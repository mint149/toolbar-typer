import { App, Editor, Plugin, PluginSettingTab, Setting, setIcon } from "obsidian";

type SelectionBehavior = "overwrite" | "before" | "after" | "wrap";

interface InsertCommand {
  id: string;
  name: string;
  text: string;
  icon: string;
  selectionBehavior: SelectionBehavior;
}

interface PluginSettings {
  commands: InsertCommand[];
}

const DEFAULT_SETTINGS: PluginSettings = {
  commands: [
    { id: "insert-hash", name: "Insert #", text: "#", icon: "hash", selectionBehavior: "overwrite" },
    { id: "insert-caret", name: "Insert ^", text: "^", icon: "chevron-up", selectionBehavior: "overwrite" },
  ],
};

export default class InsertTextPlugin extends Plugin {
  settings: PluginSettings;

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
        editorCallback: (editor: Editor) => {
          this.insertText(editor, cmd.text, cmd.selectionBehavior);
        },
      });
    }
  }

  insertText(editor: Editor, text: string, behavior: SelectionBehavior) {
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
}

class InsertTextSettingTab extends PluginSettingTab {
  plugin: InsertTextPlugin;

  constructor(app: App, plugin: InsertTextPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    containerEl.createEl("h2", { text: "Insert Text Commands" });
    containerEl.createEl("p", {
      text: "設定変更後はプラグインを再読み込みしてください。",
      cls: "setting-item-description",
    });

    for (const [index, cmd] of this.plugin.settings.commands.entries()) {
      this.renderCommandSetting(containerEl, cmd, index);
    }

    new Setting(containerEl).addButton((btn) =>
      btn
        .setButtonText("+ コマンドを追加")
        .setCta()
        .onClick(async () => {
          this.plugin.settings.commands.push({
            id: `insert-custom-${Date.now()}`,
            name: "New Command",
            text: "",
            icon: "pencil",
            selectionBehavior: "overwrite",
          });
          await this.plugin.saveSettings();
          this.display();
        })
    );
  }

  renderCommandSetting(containerEl: HTMLElement, cmd: InsertCommand, index: number) {
    const group = containerEl.createDiv({ cls: "setting-item" });

    const info = group.createDiv({ cls: "setting-item-info" });
    info.createDiv({ cls: "setting-item-name", text: `コマンド ${index + 1}` });

    const control = group.createDiv({ cls: "setting-item-control" });

    // Name
    const nameInput = control.createEl("input", { type: "text", placeholder: "コマンド名" });
    nameInput.value = cmd.name;
    nameInput.style.marginRight = "4px";
    nameInput.addEventListener("change", async () => {
      cmd.name = nameInput.value;
      await this.plugin.saveSettings();
    });

    // Text
    const textInput = control.createEl("input", { type: "text", placeholder: "挿入するテキスト" });
    textInput.value = cmd.text;
    textInput.style.marginRight = "4px";
    textInput.addEventListener("change", async () => {
      cmd.text = textInput.value;
      await this.plugin.saveSettings();
    });

    // Icon
    const iconWrapper = control.createDiv();
    iconWrapper.style.display = "inline-flex";
    iconWrapper.style.alignItems = "center";
    iconWrapper.style.marginRight = "4px";
    iconWrapper.style.gap = "4px";

    const iconPreview = iconWrapper.createDiv();
    iconPreview.style.width = "16px";
    iconPreview.style.height = "16px";
    setIcon(iconPreview, cmd.icon || "pencil");

    const iconInput = iconWrapper.createEl("input", { type: "text", placeholder: "アイコン名 (例: hash)" });
    iconInput.value = cmd.icon || "";
    iconInput.style.width = "120px";
    iconInput.addEventListener("input", () => {
      setIcon(iconPreview, iconInput.value || "pencil");
    });
    iconInput.addEventListener("change", async () => {
      cmd.icon = iconInput.value;
      await this.plugin.saveSettings();
    });

    // Selection behavior
    const select = control.createEl("select");
    select.style.marginRight = "4px";
    const options: { value: SelectionBehavior; label: string }[] = [
      { value: "overwrite", label: "選択を上書き" },
      { value: "before", label: "選択の前に挿入" },
      { value: "after", label: "選択の後に挿入" },
      { value: "wrap", label: "選択の前後に挿入" },
    ];
    for (const opt of options) {
      const el = select.createEl("option", { value: opt.value, text: opt.label });
      if (cmd.selectionBehavior === opt.value) el.selected = true;
    }
    select.addEventListener("change", async () => {
      cmd.selectionBehavior = select.value as SelectionBehavior;
      await this.plugin.saveSettings();
    });

    // Delete
    const deleteBtn = control.createEl("button", { text: "削除" });
    deleteBtn.addEventListener("click", async () => {
      this.plugin.settings.commands.splice(index, 1);
      await this.plugin.saveSettings();
      this.display();
    });
  }
}
