use super::{Event, Result, ServiceStateMachine, tools, unknown_tool};

impl ServiceStateMachine {
    /// Change the profile and align Forager's selection for its next start.
    pub(super) async fn handle_set_saved_hive_tool(
        &mut self,
        hive: String,
        tool: Option<String>,
    ) -> Result<()> {
        let refusal =
            if self.state.hive.as_ref().map(|h| h.hive_name.as_str()) != Some(hive.as_str()) {
                Some("Choose this hive before changing its saved AI tool")
            } else if self.supervises_own() {
                Some("Stop the hive's own relay on Status before changing its saved AI tool")
            } else {
                None
            };
        if let Some(text) = refusal {
            self.outbox.push(Event::Error {
                code: "SAVED_TOOL_REFUSED".into(),
                text: text.into(),
            });
            return Ok(());
        }
        if let Some(error) = self.start_in_progress() {
            self.outbox.push(error);
            return Ok(());
        }
        if let Some(name) = tool.as_deref().filter(|name| tools::find(name).is_none()) {
            self.outbox.push(unknown_tool(name));
            return Ok(());
        }
        let Some(client) = self.hive_client() else {
            self.outbox.push(Event::Error {
                code: "SAVED_TOOL_REFUSED".into(),
                text: "hivectl is unavailable".into(),
            });
            return Ok(());
        };
        let before = self.settings.clone();
        self.settings
            .set_tool(Some(&hive), tool.as_deref().unwrap_or_default());
        self.settings.set_relay_model(&hive, None);
        if let Err(error) = self.save_settings() {
            self.settings = before;
            return Err(error);
        }
        let result =
            tokio::task::spawn_blocking(move || client.hive_set_ai_tool(&hive, tool.as_deref()))
                .await;
        if !matches!(&result, Ok(Ok(()))) {
            self.settings = before;
            self.save_settings()?;
            if let Err(error) = result? {
                self.outbox.push(Event::Error {
                    code: "SAVED_TOOL_FAILED".into(),
                    text: error.to_string(),
                });
            }
            return Ok(());
        }
        self.state.relay_model = self
            .state
            .hive
            .as_ref()
            .and_then(|h| self.settings.model_for(&h.hive_name));
        self.broadcast_state().await;
        Ok(())
    }
}
