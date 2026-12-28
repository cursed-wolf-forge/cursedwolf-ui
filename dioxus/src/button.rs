use dioxus::prelude::*;

#[derive(Clone, Copy, PartialEq, Default)]
pub enum ButtonVariant {
    #[default]
    Outline,
    Primary,
    Quiet,
    Danger,
}

impl ButtonVariant {
    fn name(self) -> &'static str {
        match self {
            ButtonVariant::Outline => "outline",
            ButtonVariant::Primary => "primary",
            ButtonVariant::Quiet => "quiet",
            ButtonVariant::Danger => "danger",
        }
    }
}

/// While `busy`, the button shows a spinner and ignores presses. `submit` sends the form it is in.
#[component]
pub fn Button(
    #[props(default)] variant: ButtonVariant,
    #[props(default)] busy: bool,
    #[props(default)] disabled: bool,
    #[props(default)] submit: bool,
    #[props(default)] onclick: EventHandler<MouseEvent>,
    #[props(extends = GlobalAttributes)] attributes: Vec<Attribute>,
    children: Element,
) -> Element {
    rsx! {
        button {
            r#type: if submit { "submit" } else { "button" },
            class: "cw-button",
            "data-variant": variant.name(),
            aria_busy: busy.then_some("true"),
            disabled,
            onclick: move |event| onclick.call(event),
            ..attributes,
            {children}
        }
    }
}

#[component]
pub fn IconButton(
    label: String,
    #[props(default)] disabled: bool,
    #[props(default)] onclick: EventHandler<MouseEvent>,
    children: Element,
) -> Element {
    rsx! {
        button {
            r#type: "button",
            class: "cw-icon-button",
            aria_label: "{label}",
            disabled,
            onclick: move |event| onclick.call(event),
            {children}
        }
    }
}
