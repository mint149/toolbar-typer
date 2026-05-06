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

// main.ts
var main_exports = {};
__export(main_exports, {
  default: () => InsertTextPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian = require("obsidian");
var DEFAULT_SETTINGS = {
  commands: [
    { id: "insert-hash", name: "Insert #", text: "#", icon: "hash", selectionBehavior: "overwrite" },
    { id: "insert-caret", name: "Insert ^", text: "^", icon: "chevron-up", selectionBehavior: "overwrite" }
  ]
};
var InsertTextPlugin = class extends import_obsidian.Plugin {
  async onload() {
    await this.loadSettings();
    this.registerInsertCommands();
    this.addSettingTab(new InsertTextSettingTab(this.app, this));
  }
  registerInsertCommands() {
    for (const cmd of this.settings.commands) {
      this.addCommand({
        id: cmd.id,
        name: cmd.name,
        icon: cmd.icon || "pencil",
        editorCallback: (editor) => {
          this.insertText(editor, cmd.text, cmd.selectionBehavior);
        }
      });
    }
  }
  insertText(editor, text, behavior) {
    const selection = editor.getSelection();
    if (selection.length === 0) {
      editor.replaceSelection(text);
      return;
    }
    if (behavior === "overwrite") {
      editor.replaceSelection(text);
    } else if (behavior === "before") {
      const from = editor.getCursor("from");
      editor.replaceSelection(selection);
      editor.setCursor(from);
      editor.replaceRange(text, from);
    } else if (behavior === "after") {
      const to = editor.getCursor("to");
      editor.replaceRange(text, to);
    } else {
      editor.replaceSelection(text + selection + text);
    }
  }
  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
};
var InsertTextSettingTab = class extends import_obsidian.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "Insert Text Commands" });
    containerEl.createEl("p", {
      text: "\u8A2D\u5B9A\u5909\u66F4\u5F8C\u306F\u30D7\u30E9\u30B0\u30A4\u30F3\u3092\u518D\u8AAD\u307F\u8FBC\u307F\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
      cls: "setting-item-description"
    });
    for (const [index, cmd] of this.plugin.settings.commands.entries()) {
      this.renderCommandSetting(containerEl, cmd, index);
    }
    new import_obsidian.Setting(containerEl).addButton(
      (btn) => btn.setButtonText("+ \u30B3\u30DE\u30F3\u30C9\u3092\u8FFD\u52A0").setCta().onClick(async () => {
        this.plugin.settings.commands.push({
          id: `insert-custom-${Date.now()}`,
          name: "New Command",
          text: "",
          icon: "pencil",
          selectionBehavior: "overwrite"
        });
        await this.plugin.saveSettings();
        this.display();
      })
    );
  }
  renderCommandSetting(containerEl, cmd, index) {
    const group = containerEl.createDiv({ cls: "setting-item" });
    const info = group.createDiv({ cls: "setting-item-info" });
    info.createDiv({ cls: "setting-item-name", text: `\u30B3\u30DE\u30F3\u30C9 ${index + 1}` });
    const control = group.createDiv({ cls: "setting-item-control" });
    const nameInput = control.createEl("input", { type: "text", placeholder: "\u30B3\u30DE\u30F3\u30C9\u540D" });
    nameInput.value = cmd.name;
    nameInput.style.marginRight = "4px";
    nameInput.addEventListener("change", async () => {
      cmd.name = nameInput.value;
      await this.plugin.saveSettings();
    });
    const textInput = control.createEl("input", { type: "text", placeholder: "\u633F\u5165\u3059\u308B\u30C6\u30AD\u30B9\u30C8" });
    textInput.value = cmd.text;
    textInput.style.marginRight = "4px";
    textInput.addEventListener("change", async () => {
      cmd.text = textInput.value;
      await this.plugin.saveSettings();
    });
    const iconWrapper = control.createDiv();
    iconWrapper.style.display = "inline-flex";
    iconWrapper.style.alignItems = "center";
    iconWrapper.style.marginRight = "4px";
    iconWrapper.style.gap = "4px";
    const iconPreview = iconWrapper.createDiv();
    iconPreview.style.width = "16px";
    iconPreview.style.height = "16px";
    (0, import_obsidian.setIcon)(iconPreview, cmd.icon || "pencil");
    const iconInput = iconWrapper.createEl("input", { type: "text", placeholder: "\u30A2\u30A4\u30B3\u30F3\u540D (\u4F8B: hash)" });
    iconInput.value = cmd.icon || "";
    iconInput.style.width = "120px";
    iconInput.addEventListener("input", () => {
      (0, import_obsidian.setIcon)(iconPreview, iconInput.value || "pencil");
    });
    iconInput.addEventListener("change", async () => {
      cmd.icon = iconInput.value;
      await this.plugin.saveSettings();
    });
    const select = control.createEl("select");
    select.style.marginRight = "4px";
    const options = [
      { value: "overwrite", label: "\u9078\u629E\u3092\u4E0A\u66F8\u304D" },
      { value: "before", label: "\u9078\u629E\u306E\u524D\u306B\u633F\u5165" },
      { value: "after", label: "\u9078\u629E\u306E\u5F8C\u306B\u633F\u5165" },
      { value: "wrap", label: "\u9078\u629E\u306E\u524D\u5F8C\u306B\u633F\u5165" }
    ];
    for (const opt of options) {
      const el = select.createEl("option", { value: opt.value, text: opt.label });
      if (cmd.selectionBehavior === opt.value) el.selected = true;
    }
    select.addEventListener("change", async () => {
      cmd.selectionBehavior = select.value;
      await this.plugin.saveSettings();
    });
    const deleteBtn = control.createEl("button", { text: "\u524A\u9664" });
    deleteBtn.addEventListener("click", async () => {
      this.plugin.settings.commands.splice(index, 1);
      await this.plugin.saveSettings();
      this.display();
    });
  }
};
