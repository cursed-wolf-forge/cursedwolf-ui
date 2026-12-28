use dioxus::prelude::*;
use serde::{de::DeserializeOwned, Deserialize};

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
