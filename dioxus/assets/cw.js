"use strict";
var CursedWolf = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/index.ts
  var index_exports = {};
  __export(index_exports, {
    applyReorder: () => applyReorder,
    openDialog: () => openDialog,
    renderSortable: () => renderSortable,
    showToast: () => showToast
  });

  // src/components/button/ignore-busy-presses.ts
  function ignoreBusyPresses() {
    document.addEventListener(
      "click",
      (event) => {
        if (!(event.target instanceof Element)) return;
        if (event.target.closest('.cw-button[aria-busy="true"]') === null) return;
        event.preventDefault();
        event.stopImmediatePropagation();
      },
      { capture: true }
    );
  }

  // src/components/dialog/open-dialog.ts
  function openDialog(dialog) {
    if (dialog.open) return;
    const listeners = new AbortController();
    const { signal } = listeners;
    let typed = false;
    let pressedOutside = false;
    const isBusy = () => dialog.getAttribute("aria-busy") === "true";
    dialog.addEventListener("input", () => typed = true, { signal });
    dialog.addEventListener("pointerdown", (event) => pressedOutside = event.target === dialog, { signal });
    dialog.addEventListener(
      "click",
      (event) => {
        if (!(event.target instanceof Element) || isBusy()) return;
        const closer = event.target.closest("[data-cw-close]");
        const isOutside = event.target === dialog && pressedOutside && !typed;
        if (isOutside || closer !== null && closer.closest("dialog") === dialog) dialog.close();
      },
      { signal }
    );
    dialog.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape" && isBusy()) event.preventDefault();
      },
      { signal }
    );
    dialog.addEventListener(
      "cancel",
      (event) => {
        if (event.target === dialog && isBusy()) event.preventDefault();
      },
      { signal }
    );
    dialog.addEventListener(
      "close",
      (event) => {
        if (event.target === dialog) listeners.abort();
      },
      { signal }
    );
    dialog.showModal();
    dialog.querySelector("[data-cw-autofocus]")?.focus();
  }

  // src/components/dialog/attach-dialog.ts
  function attachDialog(root) {
    const listeners = new AbortController();
    const { signal } = listeners;
    const opener = document.activeElement;
    const open = () => {
      const dialog = root.querySelector("dialog");
      if (signal.aborted || dialog === null) return;
      dialog.addEventListener(
        "close",
        (event) => {
          if (event.target === dialog) root.dispatchEvent(new CustomEvent("cw-close"));
        },
        { signal }
      );
      openDialog(dialog);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", open, { signal });
    else queueMicrotask(open);
    return () => {
      listeners.abort();
      const active = document.activeElement;
      const lostFocus = active === null || active === document.body || root.contains(active);
      if (lostFocus && opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }

  // src/place-popover.ts
  var GAP = 4;
  var MARGIN = 8;
  function placePopover(popover, anchor) {
    const box = anchor.getBoundingClientRect();
    const width = document.documentElement.clientWidth;
    const bottom = Math.min(window.innerHeight, window.visualViewport?.height ?? Infinity);
    const above = box.top - GAP - MARGIN;
    const below = bottom - box.bottom - GAP - MARGIN;
    const opensUp = below < Math.min(popover.scrollHeight, 320) && above > below;
    const alignsRight = box.left + box.width / 2 > width / 2;
    popover.style.top = opensUp ? "auto" : `${box.bottom + GAP}px`;
    popover.style.bottom = opensUp ? `${window.innerHeight - box.top + GAP}px` : "auto";
    popover.style.left = alignsRight ? "auto" : `${Math.max(MARGIN, box.left)}px`;
    popover.style.right = alignsRight ? `${Math.max(MARGIN, width - box.right)}px` : "auto";
    popover.style.maxHeight = `${Math.min(360, opensUp ? above : below)}px`;
  }

  // src/components/menu/attach-menu.ts
  function attachMenu(root) {
    const listeners = new AbortController();
    const { signal } = listeners;
    const getButton = () => root.querySelector("[popovertarget]");
    const getMenu = () => root.querySelector('[role="menu"]');
    const getItems = () => [...root.querySelectorAll('[role^="menuitem"]:not(:disabled)')];
    const isOpen = (menu) => menu.matches(":popover-open");
    const placeIfOpen = () => {
      const menu = getMenu();
      const button = getButton();
      if (menu !== null && button !== null && isOpen(menu)) placePopover(menu, button);
    };
    root.addEventListener(
      "beforetoggle",
      (event) => {
        const menu = getMenu();
        const button = getButton();
        if (event.newState === "open" && menu !== null && button !== null) placePopover(menu, button);
      },
      { signal, capture: true }
    );
    root.addEventListener(
      "toggle",
      (event) => {
        if (event.newState !== "open") return;
        placeIfOpen();
        getItems()[0]?.focus();
      },
      { signal, capture: true }
    );
    window.addEventListener("resize", placeIfOpen, { signal });
    window.addEventListener("scroll", placeIfOpen, { signal, capture: true, passive: true });
    root.addEventListener(
      "click",
      (event) => {
        const isItem = event.target instanceof Element && event.target.closest('[role^="menuitem"]') !== null;
        if (isItem) getMenu()?.hidePopover();
      },
      { signal, capture: true }
    );
    root.addEventListener(
      "keydown",
      (event) => {
        const menu = getMenu();
        if (menu === null) return;
        if (!isOpen(menu)) {
          if (event.key !== "ArrowDown" || event.target !== getButton()) return;
          event.preventDefault();
          menu.showPopover();
          return;
        }
        if (event.key === "Tab") menu.hidePopover();
        const items = getItems();
        const current = items.findIndex((item) => item === document.activeElement);
        const next = {
          ArrowDown: (current + 1) % items.length,
          ArrowUp: (Math.max(current, 0) - 1 + items.length) % items.length,
          Home: 0,
          End: items.length - 1
        }[event.key];
        if (next === void 0) return;
        event.preventDefault();
        items[next]?.focus();
      },
      { signal }
    );
    return () => listeners.abort();
  }

  // src/components/picker/attach-picker.ts
  function attachPicker(root) {
    const listeners = new AbortController();
    const { signal } = listeners;
    let isOpen = false;
    let query = "";
    const getField = () => root.querySelector("input");
    const getPopover = () => root.querySelector("[popover]");
    const getOptions = () => [...root.querySelectorAll('[role="option"][data-value]')];
    const getCreate = () => root.querySelector("[data-cw-create]");
    const getChoices = () => [...root.querySelectorAll('[role="option"]')].filter((option) => !option.hidden);
    const getActive = () => root.querySelector("[data-active]");
    const getSelectedLabel = () => toLabel(getOptions().find((option) => option.ariaSelected === "true"));
    const activate = (option) => {
      for (const each of root.querySelectorAll("[data-active]")) delete each.dataset.active;
      if (option === void 0) {
        getField().removeAttribute("aria-activedescendant");
        return;
      }
      option.dataset.active = "";
      getField().setAttribute("aria-activedescendant", option.id);
      option.scrollIntoView({ block: "nearest" });
    };
    const filter = () => {
      const words = simplify(query).split(/\s+/);
      const options = getOptions();
      for (const option of options) {
        const text = simplify(option.textContent);
        setHidden(option, !words.every((word) => text.includes(word)));
      }
      const create = getCreate();
      if (create !== null) {
        const isKnown = options.some((option) => simplify(toLabel(option)) === simplify(query));
        setHidden(create, query === "" || isKnown);
        setText(create.querySelector("[data-cw-query]"), query);
      }
      setText(root.querySelector("[data-cw-status]"), getChoices().length === 0 ? "No matches" : "");
    };
    const activateBest = () => {
      const choices = getChoices();
      const best = query === "" ? choices.find((option) => option.ariaSelected === "true") : choices.find((option) => simplify(toLabel(option)).startsWith(simplify(query))) ?? choices[0];
      activate(best);
    };
    const place = () => {
      const popover = getPopover();
      popover.style.minWidth = `${getField().offsetWidth}px`;
      placePopover(popover, getField());
    };
    const open = () => {
      if (isOpen || getField().disabled) return;
      isOpen = true;
      query = "";
      filter();
      getPopover().showPopover();
      place();
      getField().setAttribute("aria-expanded", "true");
      activateBest();
    };
    const close = () => {
      if (!isOpen) return;
      isOpen = false;
      getPopover().hidePopover();
      getField().setAttribute("aria-expanded", "false");
      activate(void 0);
      getField().value = getSelectedLabel();
    };
    const report = (name, detail) => root.dispatchEvent(new CustomEvent(name, { detail }));
    const choose = (option) => {
      const name = query;
      close();
      if (option.dataset.value === void 0) report("cw-create", { name });
      else if (option.ariaSelected !== "true") report("cw-pick", { value: option.dataset.value });
    };
    const leave = () => {
      if (!isOpen) return;
      const text = getField().value.trim();
      const typed = getOptions().find((option) => query !== "" && simplify(toLabel(option)) === simplify(query));
      const isCleared = text === "" && root.dataset.optional === "true" && getSelectedLabel() !== "";
      if (typed !== void 0) choose(typed);
      else {
        close();
        if (isCleared) report("cw-pick", { value: null });
      }
    };
    root.addEventListener(
      "click",
      (event) => {
        if (!(event.target instanceof Element)) return;
        const option = event.target.closest('[role="option"]');
        if (option !== null) choose(option);
        else if (event.target === getField() && !isOpen) {
          open();
          getField().select();
        }
      },
      { signal }
    );
    root.addEventListener(
      "pointerdown",
      (event) => {
        if (event.target instanceof Element && event.target.closest("[popover]") !== null) event.preventDefault();
      },
      { signal }
    );
    root.addEventListener(
      "mousedown",
      (event) => {
        if (event.target instanceof Element && event.target.closest("[popover]") !== null) event.preventDefault();
      },
      { signal }
    );
    root.addEventListener(
      "input",
      (event) => {
        event.stopPropagation();
        open();
        query = getField().value.trim();
        filter();
        place();
        activateBest();
      },
      { signal }
    );
    root.addEventListener(
      "keydown",
      (event) => {
        if (event.isComposing) return;
        const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
        if (step !== void 0) {
          event.preventDefault();
          if (!isOpen) {
            open();
            return;
          }
          const choices = getChoices();
          const current = choices.findIndex((option) => option.dataset.active !== void 0);
          const next = current === -1 && step === -1 ? -1 : current + step;
          activate(choices[(next + choices.length) % choices.length]);
        } else if (isOpen && event.key === "Enter") {
          event.preventDefault();
          const active = getActive();
          if (active === null) leave();
          else choose(active);
        } else if (isOpen && event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          close();
        }
      },
      { signal }
    );
    root.addEventListener("focusout", leave, { signal });
    const placeIfOpen = () => {
      if (isOpen) place();
    };
    window.addEventListener("resize", placeIfOpen, { signal });
    window.visualViewport?.addEventListener("resize", placeIfOpen, { signal });
    window.addEventListener("scroll", placeIfOpen, { signal, capture: true, passive: true });
    const observer = new MutationObserver(() => {
      if (isOpen) filter();
      else getField().value = getSelectedLabel();
    });
    observer.observe(root, { childList: true, subtree: true, attributeFilter: ["aria-selected"] });
    return () => {
      listeners.abort();
      observer.disconnect();
    };
  }
  function toLabel(option) {
    return option?.dataset.label ?? "";
  }
  function simplify(text) {
    return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
  }
  function setText(element, text) {
    if (element !== null && element.textContent !== text) element.textContent = text;
  }
  function setHidden(element, hidden) {
    if (element.hidden !== hidden) element.hidden = hidden;
  }

  // src/components/sortable/attach-sortable.ts
  var DRAG_THRESHOLD = 4;
  var DROP_WAIT = 200;
  var SCROLL_EDGE = 48;
  function attachSortable(root) {
    const listeners = new AbortController();
    const { signal } = listeners;
    let drag = null;
    let requested = null;
    const listItems = () => [...root.querySelectorAll("[data-item-id]")];
    const acceptsInput = () => root.dataset.ready === "true" && root.dataset.busy !== "true";
    const request = (item, to, control) => {
      const items = listItems();
      const others = items.filter((each) => each !== item);
      if (to < 0 || to > others.length || to === items.indexOf(item)) return;
      const before = others[to];
      const move = { itemId: toId(item), beforeId: before === void 0 ? null : toId(before) };
      requested = { ...move, control };
      root.dispatchEvent(new CustomEvent("cw-reorder", { bubbles: true, detail: move }));
    };
    const endDrag = () => {
      if (drag === null) return;
      clearTimeout(drag.timer);
      for (const item of drag.items) item.style.removeProperty("transform");
      delete drag.item.dataset.dragging;
      delete root.dataset.dragging;
      drag = null;
    };
    const scrollAtEdge = (current) => {
      if (drag !== current || current.timer !== void 0) return;
      const { top, bottom } = root.getBoundingClientRect();
      const lowest = window.innerHeight - SCROLL_EDGE;
      let past = 0;
      if (current.y < SCROLL_EDGE && top < SCROLL_EDGE) past = current.y - SCROLL_EDGE;
      else if (current.y > lowest && bottom > lowest) past = current.y - lowest;
      if (past !== 0) {
        window.scrollBy({ top: past / 4, behavior: "instant" });
        placeItems(current);
      }
      requestAnimationFrame(() => scrollAtEdge(current));
    };
    const settle = () => {
      if (requested === null) return;
      const items = listItems();
      const at = items.findIndex((item2) => toId(item2) === requested?.itemId);
      const item = items[at];
      const next = items[at + 1];
      if (item === void 0 || (next === void 0 ? null : toId(next)) !== requested.beforeId) return;
      const status = root.querySelector("[data-cw-status]");
      if (status !== null)
        status.textContent = `${item.dataset.itemLabel ?? "Item"} moved to ${at + 1} of ${items.length}`;
      if (document.activeElement === null || document.activeElement === document.body)
        toControl(item, requested.control)?.focus();
      requested = null;
    };
    const observer = new MutationObserver((records) => {
      const changed = records.some(
        (record) => [...record.addedNodes, ...record.removedNodes].some(
          (node) => node instanceof HTMLElement && node.dataset.itemId !== void 0
        )
      );
      if (!changed) return;
      endDrag();
      settle();
    });
    observer.observe(root, { childList: true, subtree: true });
    root.addEventListener(
      "click",
      (event) => {
        const button = toElement(event.target)?.closest("[data-cw-move]");
        const item = button?.closest("[data-item-id]");
        if (button == null || item == null || !acceptsInput()) return;
        const up = button.dataset.cwMove === "up";
        request(item, listItems().indexOf(item) + (up ? -1 : 1), up ? "up" : "down");
      },
      { signal }
    );
    root.addEventListener(
      "keydown",
      (event) => {
        const item = toHandle(event.target)?.closest("[data-item-id]");
        if (item == null || event.altKey || event.ctrlKey || event.metaKey) return;
        const items = listItems();
        const from = items.indexOf(item);
        const to = { ArrowUp: from - 1, ArrowDown: from + 1, Home: 0, End: items.length - 1 }[event.key];
        if (to === void 0) return;
        event.preventDefault();
        if (acceptsInput() && drag === null) request(item, to, "handle");
      },
      { signal }
    );
    root.addEventListener(
      "pointerdown",
      (event) => {
        const handle = toHandle(event.target);
        const item = handle?.closest("[data-item-id]");
        if (handle == null || item == null || event.button !== 0 || !acceptsInput()) return;
        if (drag !== null && drag.timer === void 0) return;
        endDrag();
        const items = listItems();
        const from = items.indexOf(item);
        const boxes = items.map(toBox);
        const startY = event.clientY + window.scrollY;
        drag = { pointerId: event.pointerId, item, items, boxes, from, to: from, startY, y: event.clientY, active: false };
        handle.setPointerCapture(event.pointerId);
      },
      { signal }
    );
    root.addEventListener(
      "pointermove",
      (event) => {
        if (drag === null || drag.timer !== void 0 || event.pointerId !== drag.pointerId) return;
        drag.y = event.clientY;
        if (!drag.active) {
          if (Math.abs(drag.y + window.scrollY - drag.startY) < DRAG_THRESHOLD) return;
          drag.active = true;
          root.dataset.dragging = "true";
          drag.item.dataset.dragging = "true";
          scrollAtEdge(drag);
        }
        placeItems(drag);
      },
      { signal }
    );
    root.addEventListener(
      "pointerup",
      (event) => {
        if (drag === null || drag.timer !== void 0 || event.pointerId !== drag.pointerId) return;
        const { item, active, from, to } = drag;
        if (!active || from === to) {
          endDrag();
          return;
        }
        drag.timer = setTimeout(endDrag, DROP_WAIT);
        request(item, to, "handle");
      },
      { signal }
    );
    root.addEventListener("pointercancel", endDrag, { signal });
    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Escape" || drag === null || !drag.active) return;
        event.preventDefault();
        event.stopPropagation();
        endDrag();
      },
      { signal, capture: true }
    );
    document.addEventListener(
      "pointerdown",
      (event) => {
        if (!root.contains(event.target)) requested = null;
      },
      { signal, capture: true }
    );
    return () => {
      listeners.abort();
      observer.disconnect();
      endDrag();
    };
  }
  function placeItems(drag) {
    const moved = drag.y + window.scrollY - drag.startY;
    const { boxes, from, items } = drag;
    const held = boxes[from];
    const first = boxes[0];
    const last = boxes[boxes.length - 1];
    const offset = Math.max(first.top - held.top, Math.min(last.bottom - held.bottom, moved));
    const isBefore = (box, index) => index < from ? held.top + offset >= box.middle : held.bottom + offset > box.middle;
    drag.to = boxes.filter((box, index) => index !== from && isBefore(box, index)).length;
    const second = boxes[1];
    const gap = second === void 0 ? 0 : second.top - first.bottom;
    const room = held.bottom - held.top + gap;
    for (const [index, item] of items.entries()) {
      let shift = 0;
      if (index === from) shift = offset;
      else if (index > from && index <= drag.to) shift = -room;
      else if (index < from && index >= drag.to) shift = room;
      item.style.transform = `translateY(${shift}px)`;
    }
  }
  function toBox(item) {
    const box = item.getBoundingClientRect();
    const top = box.top + window.scrollY;
    return { top, bottom: top + box.height, middle: top + box.height / 2 };
  }
  function toId(item) {
    return item.dataset.itemId ?? "";
  }
  function toControl(item, control) {
    return item.querySelector(control === "handle" ? "[data-cw-handle]" : `[data-cw-move="${control}"]`);
  }
  function toHandle(target) {
    return toElement(target)?.closest("[data-cw-handle]") ?? null;
  }
  function toElement(target) {
    return target instanceof Element ? target : null;
  }

  // src/components/field/write-value.ts
  function writeValue(field, value) {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(field, value);
  }

  // src/components/field/accept-digits-only.ts
  function acceptDigitsOnly() {
    document.addEventListener(
      "beforeinput",
      (event) => {
        if (toDigitsField(event.target) === null || event.inputType !== "insertText") return;
        if (event.data !== null && /\D/.test(event.data)) event.preventDefault();
      },
      { capture: true }
    );
    document.addEventListener(
      "input",
      (event) => {
        const field = toDigitsField(event.target);
        if (field !== null && /\D/.test(field.value)) writeValue(field, field.value.replace(/\D/g, ""));
      },
      { capture: true }
    );
  }
  function toDigitsField(target) {
    return target instanceof HTMLInputElement && target.dataset.cwDigits !== void 0 ? target : null;
  }

  // src/components/stepper/attach-stepper.ts
  function attachStepper(root) {
    const listeners = new AbortController();
    const { signal } = listeners;
    const getField = () => root.querySelector("input");
    const change = (field, wanted) => {
      const least = Number(root.dataset.min ?? 0);
      const most = Number(root.dataset.max ?? 999);
      const next = String(Math.min(most, Math.max(least, wanted)));
      if (next === field.value) return;
      writeValue(field, next);
      field.dispatchEvent(new Event("input", { bubbles: true }));
    };
    root.addEventListener(
      "click",
      (event) => {
        const button = event.target instanceof Element ? event.target.closest("[data-cw-step]") : null;
        const field = getField();
        if (button === null || field === null || field.disabled) return;
        change(field, Number(field.value) + (button.getAttribute("data-cw-step") === "up" ? 1 : -1));
      },
      { signal }
    );
    root.addEventListener(
      "keydown",
      (event) => {
        const step = { ArrowUp: 1, ArrowDown: -1 }[event.key];
        const field = getField();
        if (step === void 0 || field === null || event.target !== field) return;
        event.preventDefault();
        change(field, Number(field.value) + step);
      },
      { signal }
    );
    root.addEventListener(
      "blur",
      (event) => {
        const field = getField();
        if (field !== null && event.target === field) change(field, Number(field.value));
      },
      { signal, capture: true }
    );
    return () => listeners.abort();
  }

  // src/define-element.ts
  function defineElement(name, attach) {
    if (customElements.get(name) !== void 0) return;
    customElements.define(
      name,
      class extends HTMLElement {
        #detach = null;
        connectedCallback() {
          this.#detach = attach(this);
        }
        disconnectedCallback() {
          this.#detach?.();
          this.#detach = null;
        }
      }
    );
  }

  // src/components/sortable/reorder.ts
  function applyReorder(items, { itemId, beforeId }) {
    const item = items.find((each) => each.id === itemId);
    const others = items.filter((each) => each.id !== itemId);
    const at = beforeId === null ? others.length : others.findIndex((each) => each.id === beforeId);
    if (item === void 0 || at === -1) return [...items];
    return others.toSpliced(at, 0, item);
  }

  // src/components/sortable/render-sortable.ts
  var GRIP = '<span class="cw-icon" data-icon="grip" aria-hidden="true"></span>';
  var CHEVRON = '<span class="cw-icon" data-icon="chevron" aria-hidden="true"></span>';
  function renderSortable(root, { label, items }) {
    const list = root.querySelector("ul") ?? addList(root);
    list.setAttribute("aria-label", label);
    const rows = new Map([...list.querySelectorAll("li")].map((row) => [row.dataset.itemId, row]));
    for (const [index, item] of items.entries()) {
      const row = rows.get(item.id) ?? toRow(item);
      updateRow(row, item, { first: index === 0, last: index === items.length - 1 });
      if (list.children[index] !== row) list.insertBefore(row, list.children[index] ?? null);
    }
    while (list.children.length > items.length) list.lastElementChild?.remove();
  }
  function addList(root) {
    const list = document.createElement("ul");
    list.className = "cw-sortable-list";
    const status = document.createElement("div");
    status.className = "cw-visually-hidden";
    status.role = "status";
    status.dataset.cwStatus = "";
    root.replaceChildren(list, status);
    return list;
  }
  function toRow(item) {
    const row = document.createElement("li");
    row.className = "cw-sortable-item";
    row.dataset.itemId = item.id;
    row.innerHTML = `
    <button type="button" class="cw-icon-button cw-sortable-handle" data-cw-handle>${GRIP}</button>
    <span class="cw-sortable-label"></span>
    <button type="button" class="cw-icon-button" tabindex="-1" data-cw-move="up">${CHEVRON}</button>
    <button type="button" class="cw-icon-button" tabindex="-1" data-cw-move="down">${CHEVRON}</button>`;
    return row;
  }
  function updateRow(row, { label }, { first, last }) {
    row.dataset.itemLabel = label;
    const [handle, up, down] = row.querySelectorAll("button");
    row.querySelector(".cw-sortable-label").textContent = label;
    handle?.setAttribute("aria-label", `Reorder ${label}`);
    handle?.setAttribute("aria-keyshortcuts", "ArrowUp ArrowDown Home End");
    up?.setAttribute("aria-label", `Move ${label} up`);
    up?.setAttribute("aria-disabled", String(first));
    down?.setAttribute("aria-label", `Move ${label} down`);
    down?.setAttribute("aria-disabled", String(last));
  }

  // src/components/toast/show-toast.ts
  var MOST_AT_ONCE = 3;
  var SECONDS = 4;
  var SECONDS_WITH_ACTION = 8;
  var ANNOUNCE_DELAY = 50;
  var closers = /* @__PURE__ */ new Map();
  var region = null;
  function showToast({ text, action, tone }) {
    const parent = getRegion();
    return new Promise((resolve) => {
      const toast = document.createElement("div");
      toast.className = "cw-toast";
      if (tone !== void 0) {
        toast.dataset.tone = tone;
        toast.append(toIcon(tone));
      }
      if (tone === "error") toast.role = "alert";
      const words = document.createElement("span");
      words.className = "cw-toast-text";
      words.textContent = text;
      toast.append(words);
      let timer;
      let cameFrom = null;
      const close = (pressed) => {
        if (!closers.delete(toast)) return;
        clearTimeout(timer);
        const hadFocus = toast.contains(document.activeElement);
        toast.remove();
        if (hadFocus && cameFrom instanceof HTMLElement && cameFrom.isConnected) cameFrom.focus();
        resolve(pressed);
      };
      const wait = () => {
        clearTimeout(timer);
        if (toast.matches(":hover, :focus-within")) return;
        timer = setTimeout(() => close(false), (action === void 0 ? SECONDS : SECONDS_WITH_ACTION) * 1e3);
      };
      if (action !== void 0) {
        const button = toButton("cw-button", () => close(true));
        button.dataset.variant = "quiet";
        button.textContent = action;
        toast.append(button);
      }
      const dismiss = toButton("cw-icon-button", () => close(false));
      dismiss.ariaLabel = "Dismiss";
      dismiss.append(toIcon("close"));
      toast.append(dismiss);
      toast.addEventListener("pointerenter", () => clearTimeout(timer));
      toast.addEventListener("pointerleave", wait);
      toast.addEventListener("focusin", ({ relatedTarget }) => {
        clearTimeout(timer);
        if (!toast.contains(relatedTarget)) cameFrom = relatedTarget;
      });
      toast.addEventListener("focusout", () => setTimeout(wait));
      setTimeout(() => {
        closers.set(toast, () => close(false));
        parent.append(toast);
        wait();
        while (closers.size > MOST_AT_ONCE) closers.values().next().value?.();
      }, ANNOUNCE_DELAY);
    });
  }
  function getRegion() {
    if (region === null) {
      region = document.createElement("div");
      region.className = "cw-toasts";
      region.role = "status";
      region.popover = "manual";
    }
    if (!region.isConnected) {
      document.body.append(region);
      region.showPopover();
    }
    return region;
  }
  function toButton(className, onPress) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.addEventListener("click", onPress);
    return button;
  }
  function toIcon(name) {
    const icon = document.createElement("span");
    icon.className = "cw-icon";
    icon.dataset.icon = name;
    icon.ariaHidden = "true";
    return icon;
  }

  // src/index.ts
  if (typeof document !== "undefined") {
    ignoreBusyPresses();
    acceptDigitsOnly();
    defineElement("cw-dialog", attachDialog);
    defineElement("cw-menu", attachMenu);
    defineElement("cw-picker", attachPicker);
    defineElement("cw-stepper", attachStepper);
    defineElement("cw-sortable", attachSortable);
  }
  return __toCommonJS(index_exports);
})();
