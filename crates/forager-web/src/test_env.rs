//! Environment variables that a test gives a value for a while.

use std::ffi::{OsStr, OsString};

/// An environment variable with a value for one test, put back once the test
/// is done with it. The tests that use it hold [`crate::watch::TEST_TURN`],
/// so no two of them change the environment at once.
pub(crate) struct EnvVar {
    name: &'static str,
    was: Option<OsString>,
}

impl EnvVar {
    pub(crate) fn set(name: &'static str, value: impl AsRef<OsStr>) -> Self {
        let was = std::env::var_os(name);
        // SAFETY: nothing that runs beside these tests reads the environment
        // other than through the standard library, which locks it.
        unsafe { std::env::set_var(name, value) };
        Self { name, was }
    }
}

impl Drop for EnvVar {
    fn drop(&mut self) {
        // SAFETY: as where it was set.
        match &self.was {
            Some(was) => unsafe { std::env::set_var(self.name, was) },
            None => unsafe { std::env::remove_var(self.name) },
        }
    }
}
