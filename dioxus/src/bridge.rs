//! The one place that talks to Dioxus's JavaScript bridge. It knows nothing about any component.
use dioxus::{core::spawn_forever, prelude::*};
use serde::{de::DeserializeOwned, Deserialize, Serialize};

/// Dioxus cannot listen for custom events itself, so this does it in JavaScript.
const LISTEN: &str = r#"
const [id, name] = await dioxus.recv();
const element = document.getElementById(id);
if (element) {
  element.addEventListener(name, (event) => dioxus.send({ detail: event.detail ?? null }));
  dioxus.send("ready");
}
"#;

#[derive(Deserialize)]
#[serde(untagged)]
enum Message<Detail> {
    Event { detail: Detail },
    Ready(#[allow(dead_code)] String),
}

/// Calls `on_event` with each `name` event's detail. The signal turns true once it is listening.
pub fn use_element_event<Detail: DeserializeOwned + 'static>(
    id: &str,
    name: &'static str,
    on_event: EventHandler<Detail>,
) -> Signal<bool> {
    let mut ready = use_signal(|| false);
    let id = id.to_string();
    use_effect(move || {
        let mut messages = document::eval(LISTEN);
        let sent = messages.send((id.clone(), name));
        spawn(async move {
            if sent.is_err() {
                return;
            }
            while let Ok(message) = messages.recv::<Message<Detail>>().await {
                match message {
                    Message::Event { detail } => on_event.call(detail),
                    Message::Ready(_) => ready.set(true),
                }
            }
        });
    });
    ready
}

const CALL: &str = r#"
const [name, value] = await dioxus.recv();
return CursedWolf[name](value);
"#;

/// Calls a function of the shared script. `then` gets its answer, even if the component has gone by then.
pub fn call_script<Answer: DeserializeOwned + 'static>(
    name: &'static str,
    value: impl Serialize + 'static,
    then: impl FnOnce(Answer) + 'static,
) {
    spawn_forever(async move {
        let call = document::eval(CALL);
        if call.send((name, value)).is_err() {
            return;
        }
        if let Ok(answer) = call.join::<Answer>().await {
            then(answer);
        }
    });
}

/// An element id that is the same on the server and in the browser.
pub fn use_element_id() -> String {
    use_hook(|| format!("cw-{}", dioxus::core::current_scope_id().0))
}
