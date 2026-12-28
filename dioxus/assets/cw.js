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
    attachSortable: () => attachSortable,
    renderSortable: () => renderSortable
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

  // src/components/sortable/attach-sortable.ts
  var DRAG_THRESHOLD = 4;
  var DROP_WAIT = 200;
  var SCROLL_EDGE = 48;
  var attached = /* @__PURE__ */ new WeakMap();
  function attachSortable(root) {
    const existing = attached.get(root);
    if (existing !== void 0) return existing;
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
    const detach = () => {
      listeners.abort();
      observer.disconnect();
      endDrag();
      attached.delete(root);
    };
    attached.set(root, detach);
    return detach;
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

  // src/components/sortable/define-sortable.ts
  function defineSortable() {
    if (customElements.get("cw-sortable") !== void 0) return;
    customElements.define(
      "cw-sortable",
      class extends HTMLElement {
        #detach = null;
        connectedCallback() {
          this.#detach = attachSortable(this);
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
    <button type="button" class="cw-icon-button cw-sortable-handle" data-cw-handle></button>
    <span class="cw-sortable-label"></span>
    <button type="button" class="cw-icon-button" tabindex="-1" data-cw-move="up"></button>
    <button type="button" class="cw-icon-button" tabindex="-1" data-cw-move="down"></button>`;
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

  // src/index.ts
  if (typeof document !== "undefined") {
    ignoreBusyPresses();
    defineSortable();
  }
  return __toCommonJS(index_exports);
})();
