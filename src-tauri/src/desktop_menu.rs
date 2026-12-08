use tauri::menu::{Menu, MenuItem, MenuItemKind, PredefinedMenuItem as P, Submenu};

const ACTIONS: &[&str] = &[
    "new-tab",
    "close-tab",
    "clone",
    "init",
    "open",
    "repositories",
    "editor",
    "terminal",
    "reveal",
    "preferences",
    "sidebar",
    "support",
    "shortcuts",
];

pub fn action(id: &str) -> Option<&str> {
    id.strip_prefix("floe.menu.")
        .filter(|action| ACTIONS.contains(action))
}

fn item(
    app: &tauri::AppHandle,
    action: &str,
    title: &str,
    accelerator: Option<&str>,
) -> tauri::Result<MenuItem<tauri::Wry>> {
    MenuItem::with_id(app, format!("floe.menu.{action}"), title, true, accelerator)
}

/// Native entry points dispatch to the same guarded frontend actions as toolbar buttons.
/// Keep platform Edit/Window menus and the existing draft-saving quit handshake.
pub fn build(app: &tauri::AppHandle) -> tauri::Result<Menu<tauri::Wry>> {
    let menu = Menu::default(app)?;
    let quit = MenuItem::with_id(
        app,
        "branchdesk.quit",
        "Quit FLOE",
        true,
        Some("CmdOrCtrl+Q"),
    )?;
    #[cfg(target_os = "macos")]
    {
        menu.remove_at(0)?;
        menu.insert(
            &Submenu::with_items(
                app,
                "FLOE",
                true,
                &[
                    &P::about(app, Some("About FLOE"), None)?,
                    &P::separator(app)?,
                    &item(app, "preferences", "Preferences…", Some("CmdOrCtrl+,"))?,
                    &P::separator(app)?,
                    &P::services(app, None)?,
                    &P::separator(app)?,
                    &P::hide(app, None)?,
                    &P::hide_others(app, None)?,
                    &P::show_all(app, None)?,
                    &P::separator(app)?,
                    &quit,
                ],
            )?,
            0,
        )?;
    }
    // Keep native window controls but reserve Cmd/Ctrl+W for the active tab.
    let close_window_text = P::close_window(app, None)?.text()?;
    for entry in menu.items()? {
        if let MenuItemKind::Submenu(submenu) = entry {
            if submenu.text()? == "Window" {
                for (index, child) in submenu.items()?.iter().enumerate().rev() {
                    if let MenuItemKind::Predefined(item) = child {
                        if item.text()? == close_window_text {
                            submenu.remove_at(index)?;
                        }
                    }
                }
                submenu.append(&item(app, "close-window", "Close Window", Some("CmdOrCtrl+Shift+W"))?)?;
            }
        }
    }
    // Replace only the default File submenu, preserving standard text-edit commands.
    let mut position = 0;
    for (index, entry) in menu.items()?.iter().enumerate() {
        match entry {
            MenuItemKind::Submenu(submenu) if submenu.text()? == "File" => {
                menu.remove_at(index)?;
                position = index;
                break;
            }
            _ => {}
        }
    }
    let file = Submenu::with_items(
        app,
        "File",
        true,
        &[
            &item(app, "new-tab", "New Tab", Some("CmdOrCtrl+T"))?,
            // Close the active surface/tab; window shutdown has a distinct shortcut.
            &item(app, "close-tab", "Close Tab", Some("CmdOrCtrl+W"))?,
            &P::separator(app)?,
            &item(app, "clone", "Clone Repo…", None)?,
            &item(app, "init", "Init Repo…", None)?,
            &item(app, "open", "Open Repo…", Some("CmdOrCtrl+O"))?,
            &item(app, "repositories", "Open Repo Management", None)?,
            &P::separator(app)?,
            &item(app, "editor", "Open Repo in External Editor", None)?,
            &item(app, "terminal", "Open Terminal", None)?,
            &item(app, "reveal", "Open in File Manager", None)?,
            #[cfg(not(target_os = "macos"))]
            &P::separator(app)?,
            #[cfg(not(target_os = "macos"))]
            &item(app, "preferences", "Preferences…", Some("CmdOrCtrl+,"))?,
            #[cfg(not(target_os = "macos"))]
            &P::separator(app)?,
            #[cfg(not(target_os = "macos"))]
            &quit,
        ],
    )?;
    menu.insert(&file, position)?;
    let mut view_found = false;
    for entry in menu.items()? {
        match entry {
            MenuItemKind::Submenu(submenu) if submenu.text()? == "View" => {
                submenu.append(&P::separator(app)?)?;
                submenu.append(&item(app, "sidebar", "Toggle Left Panel", None)?)?;
                view_found = true;
                break;
            }
            _ => {}
        }
    }
    if !view_found {
        menu.insert(
            &Submenu::with_items(
                app,
                "View",
                true,
                &[&item(app, "sidebar", "Toggle Left Panel", None)?],
            )?,
            2,
        )?;
    }
    for entry in menu.items()? {
        match entry {
            MenuItemKind::Submenu(submenu) if submenu.text()? == "Help" => {
                if !submenu.items()?.is_empty() {
                    submenu.append(&P::separator(app)?)?;
                }
                submenu.append(&item(app, "shortcuts", "Keyboard Shortcuts", None)?)?;
                submenu.append(&item(app, "support", "FLOE Support", None)?)?;
                #[cfg(feature = "developer-test")]
                {
                    #[cfg(target_os = "macos")]
                    let shortcut = "CmdOrCtrl+Alt+I";
                    #[cfg(not(target_os = "macos"))]
                    let shortcut = "CmdOrCtrl+Shift+I";
                    submenu.append(&P::separator(app)?)?;
                    submenu.append(&MenuItem::with_id(
                        app, "floe.developer-tools", "Toggle Developer Tools", true, Some(shortcut),
                    )?)?;
                }
                break;
            }
            _ => {}
        }
    }
    Ok(menu)
}
