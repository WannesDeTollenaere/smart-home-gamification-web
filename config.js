// Chore tags: the ONLY file you edit on the public site.
// Public repo: no secrets here. The webhook id lives only in Home Assistant.

window.CHORE_CONFIG = {
  // Where Home Assistant lives on the test Wi-Fi (plain http, no trailing slash).
  // If HA's IP changes, edit this line and push. The NFC tags never change.
  HA_BASE: "http://192.168.0.175:8123",

  // Public address of this site (used only to show the tag URLs on the index page).
  // Repo: smart-home-gamification-web (change this if you rename the repo).
  SITE_BASE: "https://wannesdetollenaere.github.io/smart-home-gamification-web/",

  // Milliseconds to show the "registering..." card before jumping to HA.
  REDIRECT_DELAY_MS: 700,

  // The chore list for the public side. Keep the ids identical to
  // HomeAssistant/input_buttons.yaml, the automation allowlist and www/chore.html.
  // id: lowercase letters, digits, underscore only (becomes input_button.chore_<id>).
  CHORES: [
    { id: "dishwasher", name: "Unload the dishwasher" },
    { id: "laundry",    name: "Fold the laundry" },
    { id: "trash",      name: "Take out the trash" },
    { id: "plants",     name: "Water the plants" },
    { id: "groceries",  name: "Put the groceries away" },
    { id: "recycling",  name: "Sort the recycling" },
    { id: "table",      name: "Set the table" },
    { id: "hallway",    name: "Tidy the hallway" },
    { id: "vacuum",     name: "Vacuum the rug" },
    { id: "desk",       name: "Tidy the desk" }
  ]
};
