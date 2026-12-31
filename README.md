# Clover Meadow · Pet_template_toy4

Four pets share one screen. Open index.html or serve this directory with a static web server. No build or external assets required.

![Game canvas at 667 by 375, without the HTML controls](meadow.png)

- Tap a pet or its name to focus. Tap the background or All pets to restore the group. The highlighted name remains the target for care.
- Drag one pet onto another to trade places. The camera scales the group down near the screen edges.
- Feed, Wash, Play, Nap and Dress affect the selected pet. Dress cycles two bows and no bow. Hide collapses the action bar.
- Landscape uses one row. Portrait uses two rows. Stats and accessories save in local storage. Slot order resets on reload.

## Customization

Keep four entries in game_config.js. Set each sprite to a transparent image path such as images/base_2.png, or leave it empty for the built-in animated animal. Whole sprites move as one piece. The built-in animals use joint physics. Give each derived game its own saveKey.

## Engine

This standalone starter uses the ragdoll, HD canvas, stats and stacking code from Mygameindie/Pet_template_toy2 at f8c61cd. The stacking module omits the unused base image preloader. The four-pet room and care buttons are specific to this project. It does not include the full two-pet mode suite or automatic engine syncing.

Run node test.cjs to check layout, selection, swapping, care and saving with a simulated DOM. Open preview.html through a local web server for manual viewport checks.
