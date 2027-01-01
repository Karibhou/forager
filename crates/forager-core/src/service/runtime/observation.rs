//! Snapshots and subscriptions for observers of the background service.

use super::{Event, ForagerService, ForagerState, broadcast};

impl ForagerService {
    /// Subscribe to the events the service publishes.
    pub fn subscribe(&self) -> broadcast::Receiver<Event> {
        self.shared.events.subscribe()
    }

    /// Read the initial state and subscribe without missing a transition
    /// between the snapshot and the first observer event.
    pub async fn subscribe_with_state(&self) -> (ForagerState, broadcast::Receiver<Event>) {
        let machine = self.shared.state_machine.lock().await;
        (machine.current_state().clone(), self.subscribe())
    }

    /// Get current state.
    pub async fn get_state(&self) -> ForagerState {
        self.shared.current_state().await
    }
}
