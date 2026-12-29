// Generated from react/ by build-dioxus.mjs.
use crate::bridge::{call_script, use_element_event, use_element_id};
use crate::IconName;
use dioxus::prelude::*;
use serde::{Deserialize, Serialize};

#[derive(Clone, PartialEq, Debug)]
pub struct SortableItem {
    pub id: String,
    pub label: String,
}

impl SortableItem {
    pub fn new(id: impl Into<String>, label: impl Into<String>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
        }
    }
}

/// Put `itemId` just before `beforeId`, or last when that is null.
#[derive(Clone, PartialEq, Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Reorder {
    pub item_id: String,
    pub before_id: Option<String>,
}

#[derive(Clone, Copy, PartialEq, Debug, Serialize)]
#[serde(rename_all = "kebab-case")]
pub enum ToastTone {
    Success,
    Error,
}

impl ToastTone {
    #[allow(dead_code)]
    pub(crate) fn name(self) -> &'static str {
        match self {
            ToastTone::Success => "success",
            ToastTone::Error => "error",
        }
    }
}

#[derive(Clone, PartialEq, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Toast {
    pub text: String,
    /// The label of a button that takes the change back, such as "Undo".
    #[serde(skip_serializing_if = "Option::is_none")]
    pub action: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub tone: Option<ToastTone>,
}

impl Toast {
    pub fn new(text: impl Into<String>) -> Self {
        Self {
            text: text.into(),
            action: None,
            tone: None,
        }
    }

    pub fn action(mut self, action: impl Into<String>) -> Self {
        self.action = Some(action.into());
        self
    }

    pub fn tone(mut self, tone: ToastTone) -> Self {
        self.tone = Some(tone);
        self
    }
}

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum ButtonVariant {
    Outline,
    Primary,
    Quiet,
    Danger,
}

impl ButtonVariant {
    #[allow(dead_code)]
    pub(crate) fn name(self) -> &'static str {
        match self {
            ButtonVariant::Outline => "outline",
            ButtonVariant::Primary => "primary",
            ButtonVariant::Quiet => "quiet",
            ButtonVariant::Danger => "danger",
        }
    }
}

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum Tone {
    Info,
    Success,
    Warning,
    Error,
}

impl Tone {
    #[allow(dead_code)]
    pub(crate) fn name(self) -> &'static str {
        match self {
            Tone::Info => "info",
            Tone::Success => "success",
            Tone::Warning => "warning",
            Tone::Error => "error",
        }
    }
}

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum DialogSize {
    Normal,
    Wide,
}

impl DialogSize {
    #[allow(dead_code)]
    pub(crate) fn name(self) -> &'static str {
        match self {
            DialogSize::Normal => "normal",
            DialogSize::Wide => "wide",
        }
    }
}

#[derive(Clone, PartialEq, Debug)]
pub struct Choice {
    pub value: String,
    pub label: String,
}

impl Choice {
    pub fn new(value: impl Into<String>, label: impl Into<String>) -> Self {
        Self {
            value: value.into(),
            label: label.into(),
        }
    }
}

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum Load {
    Loading,
    Failed,
    Empty,
    Ready,
}

impl Load {
    #[allow(dead_code)]
    pub(crate) fn name(self) -> &'static str {
        match self {
            Load::Loading => "loading",
            Load::Failed => "failed",
            Load::Empty => "empty",
            Load::Ready => "ready",
        }
    }
}

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum MenuItemVariant {
    Normal,
    Danger,
}

impl MenuItemVariant {
    #[allow(dead_code)]
    pub(crate) fn name(self) -> &'static str {
        match self {
            MenuItemVariant::Normal => "normal",
            MenuItemVariant::Danger => "danger",
        }
    }
}

#[derive(Clone, PartialEq, Debug)]
pub struct PickerOption {
    pub value: String,
    pub label: String,
    pub detail: Option<String>,
}

impl PickerOption {
    pub fn new(value: impl Into<String>, label: impl Into<String>) -> Self {
        Self {
            value: value.into(),
            label: label.into(),
            detail: None,
        }
    }

    pub fn detail(mut self, detail: impl Into<String>) -> Self {
        self.detail = Some(detail.into());
        self
    }
}

/// The number that was typed or stepped to.
#[derive(Clone, PartialEq, Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct Step {
    pub value: u32,
}

/// What was picked, or null once an optional picker is emptied.
#[derive(Clone, PartialEq, Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct Pick {
    pub value: Option<String>,
}

/// The name typed for something new.
#[derive(Clone, PartialEq, Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct Create {
    pub name: String,
}

/// The items in their new order. Unchanged when either item is no longer there.
pub fn apply_reorder(items: Vec<SortableItem>, reorder: Reorder) -> Vec<SortableItem> {
    let moved = items.iter().filter(|each| { each.id == reorder.item_id }).cloned().collect::<Vec<_>>();
    let others = items.iter().filter(|each| { each.id != reorder.item_id }).cloned().collect::<Vec<_>>();
    if reorder.before_id.is_none() {
        return [others.clone(), moved.clone()].concat();
    }
    if !others.iter().any(|each| { Some(&each.id) == reorder.before_id.as_ref() }) {
        return items.clone();
    }
    others.iter().flat_map(|each| { if Some(&each.id) == reorder.before_id.as_ref() { [moved.clone(), vec![each.clone()]].concat() } else { vec![each.clone()] } }).collect::<Vec<_>>()
}

/// Says what just happened, with Undo. Resolves to true if its action was pressed, or false once it has gone.
///
/// Behind an open dialog it cannot be pressed or read out, so show an Alert inside the dialog instead.
///
/// Here `then` is given the answer. It can outlive the component that asked, so the signals it uses must too.
pub fn show_toast(toast: Toast, then: impl FnOnce(bool) + 'static) {
    call_script("showToast", toast, then);
}

/// Does something. At most one `primary` in view. Set `busy` while it saves.
#[component]
pub fn Button(
    #[props(default = ButtonVariant::Outline)] variant: ButtonVariant,
    /// Shows a spinner and ignores presses.
    #[props(default = false)] busy: bool,
    #[props(default = false)] disabled: bool,
    /// Sends the form it is in.
    #[props(default = false)] submit: bool,
    #[props(default)] onclick: Option<EventHandler<MouseEvent>>,
    children: Element,
    #[props(extends = GlobalAttributes, extends = button)] attributes: Vec<Attribute>,
) -> Element {
    rsx! {
        button {
            r#type: if submit { "submit" } else { "button" },
            class: "cw-button",
            "data-variant": variant.name(),
            "aria-busy": (busy).then_some("true"),
            disabled: disabled,
            onclick: move |event: MouseEvent| { if let Some(handler) = onclick { handler.call(event); } },
            ..attributes,
            {children.clone()}
        }
    }
}

/// A button that is only a picture, for an action whose picture everyone knows.
#[component]
pub fn IconButton(
    /// Read out, and not shown.
    label: String,
    #[props(default = false)] disabled: bool,
    #[props(default)] onclick: Option<EventHandler<MouseEvent>>,
    /// An Icon.
    children: Element,
    #[props(extends = GlobalAttributes, extends = button)] attributes: Vec<Attribute>,
) -> Element {
    rsx! {
        button {
            r#type: "button",
            class: "cw-icon-button",
            "aria-label": label.clone(),
            disabled: disabled,
            onclick: move |event: MouseEvent| { if let Some(handler) = onclick { handler.call(event); } },
            ..attributes,
            {children.clone()}
        }
    }
}

/// For a form that is saved later. For a setting that applies at once, use a Switch.
#[component]
pub fn Checkbox(
    label: String,
    checked: bool,
    #[props(default = false)] disabled: bool,
    onchange: EventHandler<bool>,
) -> Element {
    rsx! {
        label {
            class: "cw-check",
            input {
                r#type: "checkbox",
                checked: checked,
                disabled: disabled,
                onchange: move |event: FormEvent| { onchange.call(event.checked()); },
            }
            "{label}"
        }
    }
}

/// A picture beside words, or in an IconButton. `icons.json` has the names.
#[component]
pub fn Icon(
    name: IconName,
) -> Element {
    rsx! {
        span {
            class: "cw-icon",
            "data-icon": name.name(),
            "aria-hidden": "true",
        }
    }
}

/// Waiting for content whose shape is not known. If it is known, use `.cw-skeleton`.
#[component]
pub fn Spinner(
    label: String,
) -> Element {
    rsx! {
        span {
            class: "cw-spinner",
            role: "status",
            "{label}"
        }
    }
}

/// For a setting that applies at once. Inside a form that is saved later, use a Checkbox.
#[component]
pub fn Switch(
    label: String,
    checked: bool,
    #[props(default = false)] disabled: bool,
    onchange: EventHandler<bool>,
) -> Element {
    rsx! {
        label {
            class: "cw-switch",
            "{label}"
            input {
                r#type: "checkbox",
                role: "switch",
                checked: checked,
                disabled: disabled,
                onchange: move |event: FormEvent| { onchange.call(event.checked()); },
            }
        }
    }
}

/// A message that stays, next to its cause. Use it inside a dialog too, where a toast cannot be reached.
#[component]
pub fn Alert(
    #[props(default = Tone::Info)] tone: Tone,
    children: Element,
    /// A button that fixes the problem.
    #[props(default)] action: Option<Element>,
) -> Element {
    rsx! {
        div {
            class: "cw-alert",
            "data-tone": tone.name(),
            role: if tone == Tone::Error { "alert" } else { "status" },
            Icon {
                name: match tone { Tone::Info => IconName::Info, Tone::Success => IconName::Success, Tone::Warning => IconName::Warning, Tone::Error => IconName::Error },
            }
            div {
                class: "cw-alert-text",
                {children.clone()}
            }
            {action.clone()}
        }
    }
}

/// Something added to a list, such as a tag, with a button that takes it off.
#[component]
pub fn Chip(
    label: String,
    on_remove: EventHandler<()>,
) -> Element {
    rsx! {
        span {
            class: "cw-chip",
            "{label}"
            IconButton {
                label: format!("Remove {label}"),
                onclick: move |_: MouseEvent| { on_remove.call(()); },
                Icon {
                    name: IconName::Close,
                }
            }
        }
    }
}

/// One of several choices that can each be on or off.
#[component]
pub fn ToggleChip(
    label: String,
    checked: bool,
    onchange: EventHandler<bool>,
) -> Element {
    rsx! {
        button {
            r#type: "button",
            class: "cw-chip",
            "aria-pressed": checked.to_string(),
            onclick: move |_: MouseEvent| { onchange.call(!checked); },
            Icon {
                name: IconName::Check,
            }
            "{label}"
        }
    }
}

/// A short task over the page. Render it to open it, and stop rendering it in `on_close`.
///
/// Its contents are already a form. Once something is typed, a press outside no longer closes it. Put
/// `data-cw-autofocus` on the control to start on, and `data-cw-close` on a button that closes it. Place it
/// outside any `<p>`: the HTML parser moves it out of one, which breaks server rendering.
#[component]
pub fn Dialog(
    title: String,
    children: Element,
    /// The buttons. A `submit` button runs `on_submit`, as does Enter in a field.
    #[props(default)] footer: Option<Element>,
    #[props(default = DialogSize::Normal)] size: DialogSize,
    /// Keeps the dialog open while work is under way.
    #[props(default = false)] busy: bool,
    #[props(default)] on_submit: Option<EventHandler<()>>,
    on_close: EventHandler<()>,
) -> Element {
    let id = use_element_id();
    use_element_event(&id, "cw-close", use_callback(move |_: Option<()>| { on_close.call(()); }));
    rsx! {
        cw-dialog {
            "id": id.clone(),
            dialog {
                class: "cw-dialog",
                "data-size": size.name(),
                "aria-labelledby": format!("{id}-title"),
                "aria-busy": busy.to_string(),
                form {
                    class: "cw-dialog-frame",
                    onsubmit: move |event: FormEvent| { event.prevent_default(); event.stop_propagation(); if let Some(handler) = on_submit { handler.call(()); } },
                    header {
                        class: "cw-dialog-header",
                        h2 {
                            id: format!("{id}-title"),
                            "{title}"
                        }
                        button {
                            r#type: "button",
                            class: "cw-icon-button",
                            "aria-label": "Close",
                            "data-cw-close": "",
                            Icon {
                                name: IconName::Close,
                            }
                        }
                    }
                    div {
                        class: "cw-dialog-body",
                        {children.clone()}
                    }
                    if let Some(footer) = footer.clone() {
                        footer {
                            class: "cw-dialog-footer",
                            {footer.clone()}
                        }
                    }
                }
            }
        }
    }
}

/// Only for what cannot be undone. Otherwise do it, and offer Undo in a toast.
#[component]
pub fn ConfirmDialog(
    /// Names the item: "Delete Pasta bake?"
    title: String,
    /// What will happen.
    children: Element,
    /// The result, such as "Delete recipe".
    confirm_label: String,
    /// The other result, such as "Keep recipe".
    cancel_label: String,
    #[props(default = false)] busy: bool,
    #[props(default)] error: Option<String>,
    on_confirm: EventHandler<()>,
    on_close: EventHandler<()>,
) -> Element {
    rsx! {
        Dialog {
            title: title.clone(),
            busy: busy,
            on_submit: move |_: ()| { on_confirm.call(()); },
            on_close: move |_: ()| { on_close.call(()); },
            footer: rsx! {
                Button {
                    "data-cw-close": "",
                    "data-cw-autofocus": "",
                    "{cancel_label}"
                }
                Button {
                    submit: true,
                    variant: ButtonVariant::Danger,
                    busy: busy,
                    "{confirm_label}"
                }
            },
            p {
                {children.clone()}
            }
            if let Some(error) = error.clone() {
                Alert {
                    tone: Tone::Error,
                    "{error}"
                }
            }
        }
    }
}

/// Nothing here yet, with the action that fills it.
#[component]
pub fn EmptyState(
    title: String,
    #[props(default)] children: Option<Element>,
    #[props(default)] action: Option<Element>,
) -> Element {
    rsx! {
        div {
            class: "cw-empty",
            p {
                class: "cw-empty-title",
                "{title}"
            }
            if let Some(children) = children.clone() {
                p {
                    {children.clone()}
                }
            }
            {action.clone()}
        }
    }
}

/// The label and note around one control.
#[component]
pub(crate) fn Field(
    /// The id of the control inside.
    id: String,
    label: String,
    #[props(default)] hint: Option<String>,
    /// What to do to fix the value. Replaces the hint.
    #[props(default)] error: Option<String>,
    children: Element,
) -> Element {
    let note = error.clone().or(hint.clone());
    rsx! {
        div {
            class: "cw-field",
            label {
                r#for: id.clone(),
                "{label}"
            }
            {children.clone()}
            if let Some(note) = note.clone() {
                p {
                    id: format!("{id}-note"),
                    class: "cw-field-note",
                    "data-tone": (error.is_some()).then_some("error"),
                    "{note}"
                }
            }
        }
    }
}

/// The id of the note that a Field shows, if it shows one.
pub(crate) fn to_note_id(id: String, hint: Option<String>, error: Option<String>) -> Option<String> {
    ((hint.is_some() || error.is_some())).then(|| format!("{id}-note"))
}

/// One line of text.
///
/// For a whole number, add `inputmode="numeric"` and `data-cw-digits`, and nothing but digits can be typed or
/// pasted. For a small number that is nudged up and down, use a NumberStepper.
#[component]
pub fn TextField(
    label: String,
    value: String,
    onchange: EventHandler<String>,
    #[props(default)] hint: Option<String>,
    /// What to do to fix the value. Replaces the hint.
    #[props(default)] error: Option<String>,
    #[props(extends = GlobalAttributes, extends = input)] attributes: Vec<Attribute>,
) -> Element {
    let id = use_element_id();
    rsx! {
        Field {
            id: id.clone(),
            label: label.clone(),
            hint: hint.clone(),
            error: error.clone(),
            input {
                r#type: "text",
                id: id.clone(),
                class: "cw-input",
                value: value.clone(),
                "aria-invalid": (error.is_some()).then_some("true"),
                "aria-describedby": to_note_id(id.clone(), hint.clone(), error.clone()),
                oninput: move |event: FormEvent| { onchange.call(event.value()); },
                ..attributes,
            }
        }
    }
}

/// Several lines of text. Grows with what is typed.
#[component]
pub fn TextArea(
    label: String,
    value: String,
    onchange: EventHandler<String>,
    #[props(default)] hint: Option<String>,
    /// What to do to fix the value. Replaces the hint.
    #[props(default)] error: Option<String>,
    #[props(extends = GlobalAttributes, extends = textarea)] attributes: Vec<Attribute>,
) -> Element {
    let id = use_element_id();
    rsx! {
        Field {
            id: id.clone(),
            label: label.clone(),
            hint: hint.clone(),
            error: error.clone(),
            textarea {
                id: id.clone(),
                class: "cw-input",
                value: value.clone(),
                "aria-invalid": (error.is_some()).then_some("true"),
                "aria-describedby": to_note_id(id.clone(), hint.clone(), error.clone()),
                oninput: move |event: FormEvent| { onchange.call(event.value()); },
                ..attributes,
            }
        }
    }
}

/// A choice from up to about seven. For more, use a Picker.
#[component]
pub fn Select(
    label: String,
    value: String,
    choices: Vec<Choice>,
    onchange: EventHandler<String>,
    #[props(default)] hint: Option<String>,
    /// What to do to fix the value. Replaces the hint.
    #[props(default)] error: Option<String>,
    #[props(default = false)] disabled: bool,
) -> Element {
    let id = use_element_id();
    rsx! {
        Field {
            id: id.clone(),
            label: label.clone(),
            hint: hint.clone(),
            error: error.clone(),
            select {
                id: id.clone(),
                class: "cw-input",
                disabled: disabled,
                "aria-invalid": (error.is_some()).then_some("true"),
                "aria-describedby": to_note_id(id.clone(), hint.clone(), error.clone()),
                onchange: move |event: FormEvent| { onchange.call(event.value()); },
                for choice in choices.clone() {
                    option {
                        key: "{choice.value}",
                        value: choice.value.clone(),
                        selected: choice.value == value,
                        "{choice.label}"
                    }
                }
            }
        }
    }
}

/// Anything that loads, whether it is loading, failed, empty or ready.
#[component]
pub fn LoadState(
    /// Leave it "ready" while refreshing, so what is already there stays on screen.
    state: Load,
    /// Such as "Loading recipes".
    loading_label: String,
    /// What went wrong, in plain words.
    error: String,
    on_retry: EventHandler<()>,
    /// An EmptyState whose action fills it.
    empty: Element,
    children: Element,
) -> Element {
    if state == Load::Loading {
        return rsx! {
            div {
                class: "cw-loading",
                Spinner {
                    label: loading_label.clone(),
                }
            }
        };
    }
    if state == Load::Failed {
        return rsx! {
            Alert {
                tone: Tone::Error,
                action: rsx! {
                    Button {
                        onclick: move |_: MouseEvent| { on_retry.call(()); },
                        "Try again"
                    }
                },
                "{error}"
            }
        };
    }
    if state == Load::Empty { empty.clone() } else { children.clone() }
}

/// Actions that are used less often.
///
/// Built from spans, because the HTML parser throws a div out of the paragraph a menu may sit in.
#[component]
pub fn Menu(
    label: String,
    /// Shows the label on the button in place of the three dots.
    #[props(default = false)] show_label: bool,
    children: Element,
) -> Element {
    let id = use_element_id();
    rsx! {
        cw-menu {
            button {
                r#type: "button",
                class: if show_label { "cw-button" } else { "cw-icon-button" },
                "popovertarget": id.clone(),
                "aria-haspopup": "menu",
                "aria-label": (!show_label).then(|| label.clone()),
                if show_label {
                    "{label}"
                }
                Icon {
                    name: if show_label { IconName::Chevron } else { IconName::More },
                }
            }
            span {
                id: id.clone(),
                "popover": "auto",
                role: "menu",
                class: "cw-menu",
                "aria-label": label.clone(),
                {children.clone()}
            }
        }
    }
}

/// One action in a Menu.
#[component]
pub fn MenuItem(
    children: Element,
    #[props(default = MenuItemVariant::Normal)] variant: MenuItemVariant,
    #[props(default = false)] disabled: bool,
    /// Set on every item of a menu that picks one of several.
    #[props(default)] checked: Option<bool>,
    on_select: EventHandler<()>,
) -> Element {
    rsx! {
        button {
            r#type: "button",
            role: if checked.is_none() { "menuitem" } else { "menuitemradio" },
            class: "cw-menu-item",
            tabindex: "-1",
            "data-variant": variant.name(),
            disabled: disabled,
            "aria-checked": checked.map(|value| value.to_string()),
            onclick: move |_: MouseEvent| { on_select.call(()); },
            if checked.is_some() {
                Icon {
                    name: IconName::Check,
                }
            }
            {children.clone()}
        }
    }
}

/// A line between two groups of actions in a Menu.
#[component]
pub fn MenuSeparator() -> Element {
    rsx! {
        span {
            role: "separator",
        }
    }
}

/// A small whole number, 0 or more, that is nudged up and down.
#[component]
pub fn NumberStepper(
    label: String,
    value: u32,
    #[props(default = 0)] min: u32,
    #[props(default = 999)] max: u32,
    /// Only gets numbers from `min` to `max`.
    onchange: EventHandler<u32>,
    #[props(default)] hint: Option<String>,
    /// What to do to fix the value. Replaces the hint.
    #[props(default)] error: Option<String>,
) -> Element {
    let id = use_element_id();
    use_element_event(&format!("{id}-stepper"), "cw-step", use_callback(move |event: Step| { onchange.call(event.value); }));
    rsx! {
        Field {
            id: id.clone(),
            label: label.clone(),
            hint: hint.clone(),
            error: error.clone(),
            cw-stepper {
                "id": format!("{id}-stepper"),
                "data-value": value.to_string(),
                "data-min": min.to_string(),
                "data-max": max.to_string(),
                button {
                    r#type: "button",
                    class: "cw-icon-button",
                    tabindex: "-1",
                    "data-cw-step": "down",
                    "aria-label": format!("{label}: one less"),
                    "aria-disabled": (value <= min).to_string(),
                    Icon {
                        name: IconName::Minus,
                    }
                }
                input {
                    r#type: "text",
                    id: id.clone(),
                    class: "cw-input",
                    inputmode: "numeric",
                    autocomplete: "off",
                    "data-cw-digits": "",
                    "value": use_hook(|| value.to_string()),
                    "aria-invalid": (error.is_some()).then_some("true"),
                    "aria-describedby": to_note_id(id.clone(), hint.clone(), error.clone()),
                }
                button {
                    r#type: "button",
                    class: "cw-icon-button",
                    tabindex: "-1",
                    "data-cw-step": "up",
                    "aria-label": format!("{label}: one more"),
                    "aria-disabled": (value >= max).to_string(),
                    Icon {
                        name: IconName::Plus,
                    }
                }
            }
        }
    }
}

/// A long list to choose from by typing. For up to about seven choices, use a Select.
///
/// Enter picks the first name that starts with what was typed, then any that contains it. Accents do not matter.
#[component]
pub fn Picker(
    label: String,
    options: Vec<PickerOption>,
    value: Option<String>,
    /// Gets null when an `optional` picker is emptied.
    onchange: EventHandler<Option<String>>,
    /// Offers to add a name that is not in the list. Add it to `options` and set `value` to it.
    #[props(default)] on_create: Option<EventHandler<String>>,
    /// Lets the field be emptied.
    #[props(default = false)] optional: bool,
    #[props(default)] placeholder: Option<String>,
    #[props(default)] hint: Option<String>,
    /// What to do to fix the value. Replaces the hint.
    #[props(default)] error: Option<String>,
) -> Element {
    let id = use_element_id();
    use_element_event(&format!("{id}-picker"), "cw-pick", use_callback(move |event: Pick| { onchange.call(event.value.clone()); }));
    use_element_event(&format!("{id}-picker"), "cw-create", use_callback(move |event: Create| { if let Some(handler) = on_create { handler.call(event.name.clone()); } }));
    rsx! {
        Field {
            id: id.clone(),
            label: label.clone(),
            hint: hint.clone(),
            error: error.clone(),
            cw-picker {
                "id": format!("{id}-picker"),
                "data-optional": if optional { "true" } else { "false" },
                input {
                    r#type: "text",
                    id: id.clone(),
                    class: "cw-input",
                    role: "combobox",
                    autocomplete: "off",
                    "aria-autocomplete": "list",
                    "aria-expanded": "false",
                    "aria-controls": format!("{id}-list"),
                    "aria-invalid": (error.is_some()).then_some("true"),
                    "aria-describedby": to_note_id(id.clone(), hint.clone(), error.clone()),
                    placeholder: placeholder.clone(),
                    "value": use_hook(|| options.iter().find(|option| Some(&option.value) == value.as_ref()).map(|option| option.label.clone())),
                }
                Icon {
                    name: IconName::Chevron,
                }
                div {
                    "popover": "manual",
                    class: "cw-menu cw-picker-list",
                    div {
                        role: "listbox",
                        id: format!("{id}-list"),
                        "aria-label": label.clone(),
                        for option in options.clone() {
                            div {
                                key: "{option.value}",
                                id: format!("{id}-{}", option.value),
                                role: "option",
                                class: "cw-menu-item",
                                "data-value": option.value.clone(),
                                "data-label": option.label.clone(),
                                "aria-selected": (Some(&option.value) == value.as_ref()).to_string(),
                                "{option.label}"
                                if let Some(option_detail) = option.detail.clone() {
                                    small {
                                        "{option_detail}"
                                    }
                                }
                            }
                        }
                        if on_create.is_some() {
                            div {
                                id: format!("{id}-create"),
                                role: "option",
                                class: "cw-menu-item",
                                "aria-selected": "false",
                                "data-cw-create": "",
                                Icon {
                                    name: IconName::Plus,
                                }
                                span {
                                    "Add "
                                    span {
                                        "data-cw-query": "",
                                    }
                                }
                            }
                        }
                    }
                    div {
                        role: "status",
                        "data-cw-status": "",
                    }
                }
            }
        }
    }
}

/// Filters what is on screen.
#[component]
pub fn SearchField(
    /// Read out, and not shown.
    label: String,
    value: String,
    onchange: EventHandler<String>,
    #[props(extends = GlobalAttributes, extends = input)] attributes: Vec<Attribute>,
) -> Element {
    rsx! {
        div {
            class: "cw-search",
            Icon {
                name: IconName::Search,
            }
            input {
                r#type: "search",
                class: "cw-input",
                "aria-label": label.clone(),
                value: value.clone(),
                oninput: move |event: FormEvent| { onchange.call(event.value()); },
                ..attributes,
            }
        }
    }
}

/// Switches between two to four views.
#[component]
pub fn SegmentedControl(
    label: String,
    value: String,
    choices: Vec<Choice>,
    onchange: EventHandler<String>,
) -> Element {
    rsx! {
        div {
            class: "cw-segmented",
            role: "group",
            "aria-label": label.clone(),
            for choice in choices.clone() {
                button {
                    key: "{choice.value}",
                    r#type: "button",
                    "aria-pressed": (choice.value == value).to_string(),
                    onclick: { let choice = choice.clone(); move |_: MouseEvent| { onchange.call(choice.value.clone()); } },
                    "{choice.label}"
                }
            }
        }
    }
}

/// A list that people put in order. It shows `items` as they are and reports moves, so apply each with
/// `apply_reorder`, or ignore it to reject it.
///
/// Dragging to the edge of the screen scrolls the page. It does not yet scroll a smaller box around the list.
#[component]
pub fn SortableList(
    label: String,
    items: Vec<SortableItem>,
    #[props(default = false)] busy: bool,
    on_reorder: EventHandler<Reorder>,
) -> Element {
    let id = use_element_id();
    let listening = use_element_event(&id, "cw-reorder", use_callback(move |event: Reorder| { on_reorder.call(event.clone()); }));
    let ready = listening();
    rsx! {
        cw-sortable {
            "id": id.clone(),
            "data-ready": if ready { "true" } else { "false" },
            "data-busy": if busy { "true" } else { "false" },
            ul {
                class: "cw-sortable-list",
                "aria-label": label.clone(),
                for (index, item) in items.clone().into_iter().enumerate() {
                    li {
                        key: "{item.id}",
                        class: "cw-sortable-item",
                        "data-item-id": item.id.clone(),
                        "data-item-label": item.label.clone(),
                        button {
                            r#type: "button",
                            class: "cw-icon-button cw-sortable-handle",
                            "data-cw-handle": "",
                            "aria-label": format!("Reorder {}", item.label),
                            "aria-keyshortcuts": "ArrowUp ArrowDown Home End",
                            Icon {
                                name: IconName::Grip,
                            }
                        }
                        span {
                            class: "cw-sortable-label",
                            "{item.label}"
                        }
                        button {
                            r#type: "button",
                            class: "cw-icon-button",
                            tabindex: "-1",
                            "data-cw-move": "up",
                            "aria-label": format!("Move {} up", item.label),
                            "aria-disabled": (index == 0).to_string(),
                            Icon {
                                name: IconName::Chevron,
                            }
                        }
                        button {
                            r#type: "button",
                            class: "cw-icon-button",
                            tabindex: "-1",
                            "data-cw-move": "down",
                            "aria-label": format!("Move {} down", item.label),
                            "aria-disabled": (index == items.len() - 1).to_string(),
                            Icon {
                                name: IconName::Chevron,
                            }
                        }
                    }
                }
            }
            div {
                class: "cw-visually-hidden",
                role: "status",
                "data-cw-status": "",
            }
        }
    }
}

/// A row that ticks off wherever it is pressed, such as shopping. Goes in an `<li>` of a `.cw-list`.
#[component]
pub fn TickRow(
    label: String,
    #[props(default)] detail: Option<String>,
    checked: bool,
    onchange: EventHandler<bool>,
) -> Element {
    rsx! {
        label {
            class: "cw-row cw-tick-row",
            input {
                r#type: "checkbox",
                checked: checked,
                onchange: move |event: FormEvent| { onchange.call(event.checked()); },
            }
            span {
                class: "cw-row-text",
                "{label}"
                if let Some(detail) = detail.clone() {
                    small {
                        "{detail}"
                    }
                }
            }
        }
    }
}
