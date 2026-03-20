#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Emitter;
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};

fn register_shortcuts(app: &tauri::App) {
  let manager = app.global_shortcut();

  let _ = manager.register(Shortcut::new(Some(Modifiers::SUPER), Code::KeyK));
  let _ = manager.register(Shortcut::new(Some(Modifiers::CONTROL), Code::KeyK));

  let digits = [
    Code::Digit1,
    Code::Digit2,
    Code::Digit3,
    Code::Digit4,
    Code::Digit5,
    Code::Digit6,
    Code::Digit7,
    Code::Digit8,
    Code::Digit9,
  ];

  for code in digits {
    let _ = manager.register(Shortcut::new(Some(Modifiers::SUPER), code));
    let _ = manager.register(Shortcut::new(Some(Modifiers::CONTROL), code));
  }

  let _ = manager.register(Shortcut::new(None, Code::Escape));
}

fn main() {
  tauri::Builder::default()
    .plugin(
      tauri_plugin_global_shortcut::Builder::new()
        .with_handler(|app, shortcut, event| {
          if event.state == ShortcutState::Pressed {
            let _ = app.emit("nexus://shortcut", shortcut.to_string());
          }
        })
        .build(),
    )
    .plugin(tauri_plugin_shell::init())
    .plugin(tauri_plugin_store::Builder::default().build())
    .setup(|app| {
      register_shortcuts(app);
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
