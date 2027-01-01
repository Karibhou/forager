//! The background service, run by this program with `--service`, as the
//! window runs it in `src-tauri/src/service/mod.rs`.
//!
//! The service is `forager-core`'s and needs no window. Its notices and relay
//! attention changes become desktop notifications here, through the desktop's
//! notification service on the session bus, so they come whether a tab is open
//! or not.

use forager_core::protocol::Event;
use forager_core::service::{ForagerService, notify, socket::AlreadyRunning};
use forager_core::state::ForagerState;
use forager_core::status::{AttentionNotices, Notice};
use std::collections::HashMap;
use std::future::Future;
use tokio::sync::broadcast;
use tracing::{info, warn};

/// The title of the notification for the service's notice `reason`, or None
/// when the notice is not one the contributor is told about on the desktop.
/// The same notices as the window's.
pub fn notification_title(reason: &str) -> Option<&'static str> {
    if notify::is_login_notice(reason) {
        Some("Forager needs you to sign in")
    } else if notify::is_hand_back_notice(reason) {
        Some("Forager handed your paused task back")
    } else if notify::is_known_bad_notice(reason) {
        Some("Forager has a known problem")
    } else {
        None
    }
}

/// Show a notification on the desktop.
async fn show(title: &str, body: &str) -> zbus::Result<()> {
    let connection = zbus::Connection::session().await?;
    let hints: HashMap<&str, zbus::Variant> = HashMap::new();
    connection
        .call_method(
            Some("org.freedesktop.Notifications"),
            "/org/freedesktop/Notifications",
            Some("org.freedesktop.Notifications"),
            "Notify",
            &(
                "Forager",
                0u32,
                "io.github.hivecommons.Forager",
                title,
                body,
                Vec::<&str>::new(),
                hints,
                -1i32,
            ),
        )
        .await?;
    Ok(())
}

/// Consume the background service's events even when there are no web clients.
async fn deliver_notices<F, Delivery>(
    initial: ForagerState,
    mut events: broadcast::Receiver<Event>,
    mut deliver: F,
) where
    F: FnMut(Notice) -> Delivery,
    Delivery: Future<Output = ()>,
{
    let mut attention = AttentionNotices::default();
    for notice in attention.update(&initial) {
        deliver(notice).await;
    }
    loop {
        match events.recv().await {
            Ok(Event::State(state)) => {
                for notice in attention.update(&state) {
                    deliver(notice).await;
                }
            }
            Ok(Event::Notice { reason }) => {
                if let Some(title) = notification_title(&reason) {
                    deliver(Notice {
                        title: title.into(),
                        body: notify::notification_body(&reason).into(),
                    })
                    .await;
                }
            }
            Ok(Event::Exiting) | Err(broadcast::error::RecvError::Closed) => break,
            Err(broadcast::error::RecvError::Lagged(count)) => {
                warn!("Skipped {count} events while delivering desktop notifications");
            }
            Ok(_) => {}
        }
    }
}

/// Run the service until it is quit or signalled, then end the process.
pub fn run() -> anyhow::Result<()> {
    info!("Starting Forager background service");
    let rt = tokio::runtime::Builder::new_multi_thread()
        .enable_all()
        .build()?;
    rt.block_on(async {
        let service = match ForagerService::new().await {
            Ok(service) => service,
            Err(e) if e.is::<AlreadyRunning>() => {
                info!("A Forager service is already running; leaving it be");
                return Ok(());
            }
            Err(e) => return Err(e),
        };

        let (initial, events) = service.subscribe_with_state().await;
        tokio::spawn(deliver_notices(initial, events, |notice| async move {
            if let Err(e) = show(&notice.title, &notice.body).await {
                warn!("Cannot show the notification: {e}");
            }
        }));

        // SIGTERM is how a session manager ends the service at logout: it
        // takes the same path as Ctrl-C, so the relay is handed back.
        let mut sigterm =
            tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate())?;
        tokio::select! {
            signal = tokio::signal::ctrl_c() => {
                signal?;
                info!("Shutdown signal received");
            }
            _ = sigterm.recv() => info!("Shutdown signal received"),
            _ = service.stopped() => info!("Forager was quit, or a newer one is taking over; stopping"),
        }
        service.shutdown_gracefully().await?;
        Ok::<(), anyhow::Error>(())
    })?;
    info!("Forager background service stopped");
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn attention_is_delivered_once_per_episode_with_no_tab_open() {
        use forager_core::service::state_machine::ServiceStateMachine;
        use forager_core::state::Mode;
        use std::future::ready;

        let mut idle = ServiceStateMachine::initial_state();
        idle.mode = Mode::Idle;
        let mut needs_attention = idle.clone();
        needs_attention.mode = Mode::NeedsAttention;

        let (sender, events) = broadcast::channel(16);
        for state in [&needs_attention, &needs_attention, &idle, &needs_attention] {
            sender.send(Event::State(state.clone())).unwrap();
        }
        sender.send(Event::Exiting).unwrap();

        let mut delivered = Vec::new();
        deliver_notices(idle, events, |notice| {
            delivered.push(notice.title);
            ready(())
        })
        .await;

        assert_eq!(
            delivered,
            ["Forager needs attention", "Forager needs attention"]
        );
    }

    #[test]
    fn notices_that_are_not_for_the_desktop_have_no_title() {
        assert_eq!(notification_title("something else happened"), None);
    }
}
