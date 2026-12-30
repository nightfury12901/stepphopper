# STATEHOPPER --- Visual Design & Animation Specification

**Document type:** Design system, UI/UX, motion and interaction
specification\
**Project:** Statehopper\
**Scope:** Visual design and presentation only\
**Implementation principle:** Extend the existing application. Do not
replace or rewrite the game engine, API, room system, multiplayer state,
or existing rules as part of this design pass.

------------------------------------------------------------------------

## 1. Product direction

Statehopper is a multiplayer property-trading board game for friends.
The interface should feel like a carefully designed modern web
application rather than a casino, a themed board-game shop, or a branded
Monopoly clone.

### 1.1 Design concept

**Minimal interface + precise board geometry + restrained 3D pieces.**

The visual language should combine:

-   Swiss / editorial-inspired layout.
-   Monochrome surfaces and typography.
-   Thin, consistent borders and dividers.
-   Generous whitespace.
-   Small, functional colour accents.
-   Subtle depth only where it communicates game state.
-   Realistic but low-complexity 3D houses, hotels, dice and player
    tokens.

The board is the primary visual object. Every other interface element
should support it without competing for attention.

### 1.2 Non-negotiable visual principles

1.  The board must be viewed from directly above: **orthographic
    top-down, zero perspective tilt**.
2.  The entire board must remain visible on desktop at normal game
    resolution.
3.  Property tiles must remain readable, including their names, prices
    and ownership state.
4.  Ownership colours must be visible on the board and in the property
    list.
5.  Houses and hotels should be the main 3D elements. They must not
    obscure tile labels or player tokens.
6.  Do not use Monopoly branding, its logo, Mr. Monopoly, branded card
    backs, or branded visual assets.
7.  Do not use a wooden tabletop, decorative room scene, plants, books,
    gradients, neon glows or ornamental frames.
8.  Avoid excessive rounded cards. Use simple rectangular surfaces,
    restrained corner radii and thin borders.
9.  Do not make every action animate. Motion should explain what
    happened.
10. Keep all existing game mechanics and rules unchanged unless a
    separate gameplay change is explicitly requested.

------------------------------------------------------------------------

## 2. Visual design system

### 2.1 Colour palette

The default interface is monochrome. Colour is reserved primarily for
ownership, player identity and important game-state feedback.

  Token                    Suggested value Usage
  ---------------------- ----------------- ------------------------------------------
  Page background                `#FFFFFF` Main application background
  Secondary background           `#F7F7F7` Quiet panels and hover surfaces
  Board surface                  `#FFFFFF` Board and unowned spaces
  Primary text                   `#171717` Headings, labels and values
  Secondary text                 `#686868` Descriptions and metadata
  Muted text                     `#929292` Disabled or low-priority content
  Main border                    `#D8D8D8` Cards, controls and separators
  Strong border                  `#252525` Board outline and important controls
  Dark action                    `#171717` Primary buttons
  Dark action text               `#FFFFFF` Text on primary buttons
  Success                        `#278653` Successful confirmations, gains
  Warning                        `#B7791F` Warnings and caution states
  Danger                         `#C43D3D` Debt, bankruptcy and destructive actions

Ownership group colours are the exception to the monochrome palette. Use
the existing country colour values from `engine.js` as the source of
truth.

**Ownership colour treatment:** - Unowned property: white tile, neutral
border, no ownership tint. - Owned property: a very light tint of the
country's existing group colour. - Ownership strip: the full-strength
group colour, clearly visible on the appropriate outer edge of the
tile. - Sidebar group heading: a small colour marker and a pale tint,
not a large saturated block. - Property owner identity: show the owner's
player indicator in the property detail or property list. - Mortgaged
property: retain its group colour, but reduce saturation and add a clear
mortgage indicator or diagonal hatch.

Do not assign a new colour to a country simply to make the design look
better. The board and property list must use the same existing group
colour.

### 2.2 Player colours

Player colours identify tokens and players, not property groups. Keep
them visually distinct from country colours where possible.

-   Show player colour as a small dot, token ring, avatar accent or thin
    marker.
-   Do not colour entire player cards.
-   The active player can have a slightly stronger outline and a small
    `YOUR TURN` / player-turn indicator.
-   Do not use a large pulsing glow around the active player.

### 2.3 Typography

Use a neutral sans-serif system stack or a clean web font such as Inter.

-   Main headings: 18--22 px, semibold.
-   Panel headings: 14--16 px, semibold.
-   Player names: 13--15 px, medium or semibold.
-   Property names: 11--13 px depending on tile dimensions.
-   Prices and balances: 12--15 px, semibold.
-   Supporting metadata: 11--12 px.
-   Button labels: 13--15 px, medium or semibold.

Use tabular numerals for cash values so balances do not shift
horizontally when they change. Avoid all-caps labels except for small
status labels.

### 2.4 Borders, surfaces and shadows

-   Standard panel border: 1 px solid `#D8D8D8`.
-   Board outline: 2 px solid `#222222`.
-   Dividers: 1 px solid `#E5E5E5`.
-   Standard panel radius: 10--14 px.
-   Small controls: 7--9 px radius.
-   Buttons: restrained hover and pressed states.
-   Shadows: optional, extremely soft, used only to separate floating
    dialogs or 3D objects from the board.

Avoid thick borders, bevelled buttons, glossy gradients and decorative
drop shadows.

### 2.5 Spacing system

Use a consistent 4 px base spacing scale:

`4 / 8 / 12 / 16 / 20 / 24 / 32 / 40`

Panels should have consistent padding. Avoid arbitrary gaps between
components.

------------------------------------------------------------------------

## 3. Overall application layout

### 3.1 Desktop layout

The desktop screen has three primary zones:

1.  **Top status bar:** room controls and player status.
2.  **Main game area:** board, with compact side panels.
3.  **Action area:** contextual turn actions aligned beneath the board.

Recommended desktop arrangement:

``` text
┌──────────────────────────────────────────────────────────────────────┐
│  Menu       Asha $543      Ben $517      Player 3      Room / Settings│
├───────────────┬────────────────────────────────┬─────────────────────┤
│               │                                │                     │
│     CHAT      │                                │     PROPERTIES      │
│               │          TOP-DOWN              │                     │
│               │           BOARD                │                     │
│               │                                │                     │
│               │                                │                     │
├───────────────┴────────────────────────────────┴─────────────────────┤
│          Go to Prison     Roll Dice     Chance     Community Chest    │
└──────────────────────────────────────────────────────────────────────┘
```

The board must receive the largest share of the available screen area.

### 3.2 Top player bar

Display each player in a compact horizontal item:

-   Player colour dot or small token icon.
-   Player name.
-   Cash balance.
-   Small status icon when in prison, on vacation, or bankrupt.
-   Active-turn marker.

The current player's item should have: - A subtle dark outline or light
neutral background. - A clear turn label or small active indicator. - No
oversized glow or animated bouncing.

The top bar must support 2--6 players. On narrow screens it can scroll
horizontally.

### 3.3 Left panel: chat

Chat should be compact and unobtrusive.

Include: - `Chat` heading. - Player-coloured identity marker. - Message
text. - Message input. - Send button.

Visual behaviour: - New messages appear at the bottom. - Auto-scroll
only when the viewer is already near the bottom. - A new-message
indicator appears if the panel is scrolled upward. - Keep the panel
height stable so messages do not move the board. - A new message can
briefly highlight, but should not trigger a large floating message over
the board. - Emotes can remain available as quick reactions, but should
be small and optional.

### 3.4 Right panel: properties

The property panel is a compact, scrollable list grouped by country or
property type.

Each group shows: - Country or group name. - Owned count / total
count. - Group colour marker. - Expand/collapse control.

Each property row shows: - Property name. - Price. - House count or
hotel indicator, if applicable. - Mortgage indicator, if applicable. -
Owner marker when showing all players' properties.

For the current player's own properties, show contextual actions through
a property detail panel or dialog rather than crowding every row with
buttons.

### 3.5 Bottom action bar

The bottom area contains only the actions relevant to the current game
phase.

Primary action: - One dark button, usually `Roll Dice`, `Buy`, or
`End Turn`. - Use a clear disabled state when the action is unavailable.

Secondary actions: - Go to Prison / jail-related actions when
relevant. - Chance / Surprise information when relevant. - Community
Chest or equivalent card information where applicable. - Vacation pot
display.

Do not show decorative buttons that do not perform an action.

------------------------------------------------------------------------

## 4. Board design

### 4.1 Board camera and geometry

**Camera:** fixed orthographic top-down view.\
**Rotation:** 0 degrees.\
**Perspective:** disabled.\
**Board shape:** square perimeter board.\
**Board count:** preserve the existing 64-tile board.

The current game board is built from four corners and fifteen spaces on
each side. Preserve the board order and tile data supplied by
`engine.js`.

The board should be a clean square with: - A thin dark outer border. -
Thin dividers between tiles. - White or near-white tile surfaces. -
Minimal corner symbols. - A central empty area for dice and optional
status information.

The board must not look like a 3D table viewed at an angle. It should
look like a flat board viewed from directly above, with 3D objects
placed on top of it.

### 4.2 Tile structure

Each tile can display: - Property or event name. - Price where
relevant. - Country colour strip for state tiles. - Small icon for
special spaces. - Ownership tint. - Building models. - Player token(s).

Tile labels must remain readable. Use responsive type sizing, but never
shrink labels so far that the property name becomes illegible.

### 4.3 Ownership visual states

Every purchasable tile needs clear visual states.

**Unowned** - White surface. - Neutral border. - Country colour strip
remains visible as the property's group identity. - No owner marker. -
No ownership tint.

**Owned** - Very light background tint based on the country colour. -
Full-strength group-colour strip. - Owner's player-colour marker may
appear as a tiny dot or ring. - The property row in the sidebar uses the
same group colour.

**Mortgaged** - Preserve the ownership tint at lower opacity. - Add a
small `MORTGAGED` label or icon in the property detail. - Optional fine
diagonal hatch. - Do not hide the owner or group colour.

**Selected** - Use a crisp dark outline around the tile. - Do not fill
the entire tile with a bright selection colour. - Show its property
detail in a panel or dialog.

**Current player location** - Place the player's token on the tile. -
Add a subtle ring around the token, not a large tile glow. - If multiple
players occupy one tile, offset tokens into a small, consistent cluster.

**Newly purchased** - Animate the tile tint from neutral to the
ownership tint. - Briefly show the owner marker. - Do not permanently
pulse the tile.

### 4.4 Country ownership colours

Use the existing group colours in `engine.js`:

  Country        Existing colour
  -------------- -----------------
  Nigeria        `#1f9d55`
  Argentina      `#5bb8e8`
  India          `#ff8c1a`
  Brazil         `#e3c000`
  Mexico         `#b0413e`
  South Africa   `#8a5a2b`
  China          `#e0322f`
  Italy          `#0f8b8d`
  Germany        `#6b7280`
  Japan          `#e8639b`
  Australia      `#7c4dcc`
  USA            `#2456c8`

These colours should appear only where they communicate a country's
property group or ownership.

### 4.5 Board centre

Keep the centre mostly empty.

Possible elements: - Two dice. - A small current-turn label. - A compact
event card when a surprise card is drawn. - A brief transaction summary.

Do not place a large logo or large decorative graphic in the centre.

The centre should not obstruct the board or compete with property
information.

------------------------------------------------------------------------

## 5. 3D object design

The board is flat. 3D models are placed on top of it as small, readable
game pieces.

### 5.1 General 3D style

Use a consistent miniature tabletop style: - Simple geometry. - Clean
silhouettes. - Soft, neutral lighting. - Slight ambient occlusion. -
Soft contact shadows. - No photorealistic textures. - No excessive
reflections. - No large environment or background scene.

The objects should feel like small physical pieces placed on a clean
printed board.

### 5.2 Houses

A property can display between one and four houses.

Visual requirements: - Small, simple 3D house. - Green or neutral green
material. - Clear roof, walls and doorway. - Consistent scale across the
board. - Small contact shadow. - Positioned inside the property tile's
reserved building area.

Building placement: - Place buildings near the inner edge of the tile,
not over the property name or price. - Use consistent spacing. - For top
and bottom rows, align buildings horizontally. - For left and right
rows, align buildings vertically. - Keep all models inside the tile
footprint or its designated building area. - If a tile is too small,
reduce building size rather than overlapping labels.

### 5.3 Hotels

At the fifth building level, display a hotel instead of five separate
houses, matching the existing engine's `houses === 5` representation.

Visual requirements: - Red hotel model. - Slightly taller and larger
than a house. - Simple rectangular building silhouette. - Clear roof and
windows. - Same lighting and material quality as houses.

When upgrading the fourth house to a hotel: 1. Remove or fade out the
four house models. 2. Scale the hotel from a small size to its final
size. 3. Settle it onto the property tile. 4. Briefly show a subtle
ownership-colour highlight.

Do not display five houses and a hotel simultaneously.

### 5.4 Player tokens

Player tokens should be compact and recognisable.

Recommended appearance: - Simple 3D pawn, vehicle, or selected token
shape. - Player colour used as the main identifying colour. - Neutral
highlights and shadows. - Consistent footprint and height.

Movement: - Tokens travel clockwise along the board. - They must follow
the existing board tile order. - They should move from tile centre to
tile centre. - Multiple tokens on one tile must be arranged without
overlap. - A token must never cover the property's name or price for a
long period.

### 5.5 Dice

Dice should be white with dark pips.

Visual requirements: - Two dice. - Rounded cube geometry. - Dark pips. -
Soft shadows. - Small amount of physical rotation during a roll. - Final
face values must match the game state.

The dice should be visible in the board centre or in a compact dice area
without obscuring property spaces.

------------------------------------------------------------------------

## 6. Animation principles

### 6.1 Motion philosophy

Animations should make game events understandable. They should not make
the game feel noisy.

Use: - Short transitions. - Ease-out movement. - Small scale changes. -
Controlled opacity fades. - Minimal rotation. - Subtle highlights.

Avoid: - Constant pulsing. - Large screen shakes. - Excessive
confetti. - Long cinematic sequences. - Animations that delay the next
player's turn. - Multiple competing animations at once.

### 6.2 Timing guide

  Animation                          Duration
  --------------------------- ---------------
  Hover / pressed state           100--160 ms
  Panel or dialog open            160--220 ms
  Panel or dialog close           120--180 ms
  Dice roll                       600--900 ms
  Token movement per tile         100--150 ms
  Property purchase               250--400 ms
  House placement                 350--550 ms
  Hotel upgrade                   450--650 ms
  Cash count update               250--450 ms
  Small toast                      1.8--2.5 s
  Turn indicator transition       180--250 ms
  Winner reveal                 700--1,200 ms

These are presentation targets, not gameplay timers. The server/game
state remains authoritative.

### 6.3 Animation sequencing

When a roll occurs, avoid firing every visual effect at once.

Recommended order: 1. Dice begin rolling. 2. Dice settle on the
authoritative result. 3. Active player's token moves tile by tile. 4.
Token settles on the destination. 5. Landing event is presented. 6.
Money, ownership or card effects animate. 7. The relevant action becomes
available.

For a player movement animation, the final token position must always
match the latest game state. If the game state updates during an
animation, finish or safely reconcile the animation rather than leaving
the token in the wrong place.

### 6.4 Reduced motion

Respect `prefers-reduced-motion`.

When enabled: - Remove token hopping. - Remove dice tumbling and use a
short fade or instant result. - Remove floating money animations. -
Remove confetti. - Use instant or very short panel transitions. - Keep
all state changes and information visible.

------------------------------------------------------------------------

## 7. Game event animation specification

This section describes how existing game events should look. It does not
add or change game rules.

### 7.1 Player joins the room

Trigger: a new player joins the lobby.

Visual sequence: 1. New player item fades and slides into the player
bar. 2. Their player-colour marker appears. 3. A small toast reads
`[Player] joined`. 4. The player count updates.

Do not animate the entire board.

### 7.2 Game starts

Trigger: host starts the game.

Visual sequence: 1. Lobby controls fade out. 2. Board and player status
become fully visible. 3. Turn indicator moves to the first player. 4.
Small toast: `Game started`. 5. Roll action becomes available to the
active player.

Do not use a full-screen splash animation.

### 7.3 Dice roll

Trigger: active player selects Roll Dice.

Visual sequence: 1. Roll button enters a pressed/loading state. 2. Dice
rotate and briefly change faces. 3. Dice settle on the exact values
returned by the game state. 4. Display the total in a small label if
useful. 5. If doubles are rolled, show a small `DOUBLES` status. 6.
Token movement begins.

Important: - Never invent a dice result for animation. - The final dice
faces must match the authoritative game state. - Do not let a cosmetic
animation trigger a second roll.

### 7.4 Player token movement

Trigger: a roll or movement card changes a player's position.

Visual sequence: 1. Token lifts slightly from the board. 2. Token
travels along the board path, one tile at a time. 3. Use a small
vertical hop between tiles if it remains subtle. 4. Token lands on the
destination tile. 5. Token returns to its normal height.

Movement rules for presentation: - Follow the existing clockwise board
order. - Animate each crossed tile in sequence. - If movement crosses
Start, briefly highlight Start and show the salary event when the game
state confirms it. - For backward movement, use the same path in
reverse. - For long movement, shorten the per-tile duration so the total
animation does not become excessive. - Never animate a token through the
board centre or across unrelated tiles.

### 7.5 Passing Start

Trigger: player passes Start and the game state applies the salary.

Visual sequence: 1. Start tile gets a brief neutral outline. 2. Player's
balance count animates upward. 3. A small `+$300` label appears near the
player's balance. 4. Label fades away.

The displayed amount must use the actual configured game result. The
current default salary is \$300.

### 7.6 Landing on an unowned property

Trigger: active player lands on an unowned purchasable property.

Visual sequence: 1. Destination tile receives a thin selection outline.
2. Property detail appears. 3. Show property name, group, purchase price
and rent information. 4. Show `Buy` and `Skip` actions. 5. The buy
action is visually primary.

Do not automatically purchase the property.

### 7.7 Buying a property

Trigger: player confirms purchase.

Visual sequence: 1. Buy action enters a short loading/pressed state. 2.
Cash balance decreases. 3. Tile surface transitions from white to a
light tint of its country colour. 4. Country colour strip becomes
prominent. 5. Owner marker appears. 6. A small `Purchased` toast
appears. 7. Property list updates.

Do not use large confetti. The property colour change itself is the main
feedback.

### 7.8 Landing on another player's property

Trigger: player lands on an owned property.

Visual sequence: 1. Destination tile is briefly outlined. 2. Property
detail shows the owner. 3. Rent amount is shown clearly. 4. Player
balance decreases. 5. Owner balance increases. 6. Show a small money
transfer indicator between player status items if possible. 7. The
property's ownership colour remains unchanged.

If the property is mortgaged or the configured rules mean no rent is
due, do not show a payment animation.

### 7.9 Landing on a tax tile

Trigger: game state applies a tax payment.

Visual sequence: 1. Tax tile receives a short outline. 2. Cash balance
decreases. 3. Vacation pot increases if the current setting routes
payments there. 4. Show a small `Tax paid` or `−$150` label. 5. Update
the pot display.

### 7.10 Surprise card

Trigger: player lands on a Surprise tile and the game draws a card.

Visual sequence: 1. Small card panel appears in the board centre. 2.
Card enters with a short vertical flip or fade. 3. Show the card text in
readable typography. 4. Apply the resulting cash or movement feedback
after the card is revealed. 5. Close or fade the card after the effect
is clear.

The card text and effects must come from the game state. Do not
fabricate a card for presentation.

### 7.11 Building a house

Trigger: player builds on a valid property.

Visual sequence: 1. Property tile is selected. 2. Build action confirms.
3. A small house rises into place from the board surface. 4. House
settles with a slight scale correction. 5. Property list updates its
building count. 6. Player cash decreases by the actual building cost.

For multiple houses: - Add only the new house. - Keep existing house
models in place. - Maintain even spacing. - Do not rebuild all buildings
unnecessarily.

### 7.12 Upgrading to a hotel

Trigger: the property reaches the fifth building level in the existing
engine.

Visual sequence: 1. Existing four houses fade or shrink away. 2. Hotel
appears with a short rise animation. 3. Hotel settles in the tile's
building area. 4. Sidebar changes from house indicators to a hotel
indicator. 5. Cash balance reflects the actual cost.

### 7.13 Selling a building

Trigger: player sells a house or hotel.

Visual sequence: 1. Selected building lifts slightly. 2. Building fades
or scales down and disappears. 3. Remaining buildings re-space if
necessary. 4. Player cash increases by the actual sale amount. 5.
Property list updates.

### 7.14 Mortgage

Trigger: player mortgages an eligible property.

Visual sequence: 1. Property colour tint becomes muted. 2. Add a small
mortgage mark or hatch. 3. Cash balance increases. 4. Property detail
shows the mortgage state. 5. Keep the original owner identity visible.

### 7.15 Lift mortgage

Trigger: player pays to lift a mortgage.

Visual sequence: 1. Mortgage hatch fades away. 2. Country colour tint
returns to its normal strength. 3. Cash balance decreases. 4. Property
detail updates.

### 7.16 Trading

Trigger: a player creates a trade offer.

Trade dialog should contain: - Other player's name. - `You give`
column. - `You receive` column. - Cash amount fields. - Property
checkboxes. - Prison card option where applicable. - Send offer and
cancel actions.

Incoming offer: 1. Small notification appears. 2. Trade panel shows the
offer. 3. Accept and Decline actions are visible.

Accepted trade: 1. A short confirmation appears. 2. Property ownership
tints update to the new owner. 3. Owner markers change. 4. Player
balances update. 5. Property lists refresh.

Declined or withdrawn trade: - Remove the offer. - Show a small status
toast. - Do not animate property ownership.

### 7.17 Prison

Trigger: player is sent to prison.

Visual sequence: 1. Token moves to the prison tile. 2. Prison tile gets
a brief outline. 3. Player status shows a small lock icon and prison
state. 4. Show the available release options in the action area.

When a player leaves prison: - Remove the lock indicator. - Show a small
`Released` toast. - Continue with the resulting game state.

Do not use a full-screen prison scene or a separate environment.

### 7.18 Vacation and pot

Trigger: player lands on Vacation.

Visual sequence: 1. Vacation tile receives a brief outline. 2. Pot
amount is shown. 3. Player balance counts up by the amount awarded. 4.
Pot display counts down to zero. 5. Player status indicates the skipped
turn.

If the pot setting is disabled, do not show a cash transfer.

### 7.19 Debt

Trigger: a player's cash becomes negative.

Visual treatment: - Cash amount switches to the danger colour. - Show a
concise debt notice. - Highlight the actions that can raise cash: sell,
mortgage, trade. - Keep the board visible. - Do not flash the entire
screen red.

The player must be able to understand that the debt state needs
resolving before continuing.

### 7.20 Bankruptcy

Trigger: player declares bankruptcy.

Visual sequence: 1. Confirmation dialog appears before the action. 2.
Player's status changes to `Bankrupt`. 3. Token becomes muted or is
removed from active movement. 4. Property ownership changes according to
the existing engine result. 5. Buildings are removed if the game state
removes them. 6. Player is no longer offered normal turn actions. 7.
Other players remain able to view the player's status.

Do not remove the player from chat or erase their historical messages.

### 7.21 Turn changes

Trigger: active turn changes.

Visual sequence: 1. Current player indicator loses emphasis. 2. New
active player item receives a thin outline or small status marker. 3.
Action label updates to `[Player]'s turn`. 4. If it is the local
player's turn, show a subtle notification. 5. Roll action becomes
available only when the game state allows it.

Avoid large glowing borders and constant pulsing.

### 7.22 Winning the game

Trigger: game state becomes over and identifies a winner.

Visual sequence: 1. Board remains visible. 2. Winner's player item
receives a clear but restrained highlight. 3. A centred winner panel
appears. 4. Show winner name and final status. 5. Use a short
celebratory animation, such as a subtle burst of monochrome particles.
6. Offer the existing exit / return action.

Avoid a long cinematic sequence, excessive confetti or forced page
navigation.

------------------------------------------------------------------------

## 8. Dialogs and contextual UI

### 8.1 Property detail dialog

When a tile is clicked, show: - Property name. - Country / group. -
Purchase price. - Owner. - Current rent. - Rent schedule. - Building
cost. - Current house or hotel count. - Mortgage state. - Actions
available to the local player.

Only show actions that are valid for the current player and game phase.
The game engine remains responsible for validating actions.

### 8.2 Buy decision

When a player lands on an unowned property: - Show the property
details. - Make `Buy` the primary action. - Make `Skip` secondary. -
Show insufficient funds clearly. - Do not allow an invalid purchase to
appear successful.

### 8.3 Trade dialog

Use a clean two-column layout on desktop and stacked layout on mobile.

Keep the give / receive comparison visually balanced. Show selected
properties as simple rows with group-colour markers.

### 8.4 Settings dialog

Preserve the existing lobby settings: - Maximum players. - Starting
cash. - Double rent. - Vacation cash. - No rent while owner is in
prison. - Mortgages. - Even building. - Random turn order.

Do not invent new rule settings in the visual redesign.

### 8.5 Confirmation dialogs

Use confirmation for destructive or consequential actions, especially: -
Declaring bankruptcy. - Removing a player. - Leaving an active game if
the current flow requires confirmation.

Keep confirmations short and specific.

------------------------------------------------------------------------

## 9. Lobby design

The lobby should use the same minimalist design system as the game.

Include: - Room code and copy control. - Player list. - Player colour
selection. - Host indicator. - Existing game settings. - Start game
button. - Waiting state when fewer than two players have joined.

Lobby behaviour: - New players appear in the player list. - Player
colours already in use cannot be selected. - Only the host can change
settings or start the game, as currently implemented. - Start action
remains disabled until the existing minimum player requirement is met. -
Show a small toast when a player joins or leaves.

No large illustrated landing page is required.

------------------------------------------------------------------------

## 10. Responsive behaviour

### 10.1 Desktop

-   Keep the board centred and fully visible.
-   Keep chat and properties in narrow side panels.
-   Keep player status in a horizontal top bar.
-   Keep the action row below the board.
-   Avoid horizontal page scrolling.

### 10.2 Tablet

-   Board remains the primary element.
-   Side panels may become collapsible drawers.
-   Player bar can scroll horizontally.
-   Action buttons can wrap to two rows.
-   Maintain the top-down camera.

### 10.3 Mobile

The full desktop composition cannot fit on a phone without making the
board unreadable.

Mobile layout: 1. Compact player strip at the top. 2. Board as the main
scrollable or fit-to-width area. 3. Primary action fixed or easily
reachable below the board. 4. Chat and properties open as separate
drawers or tabs. 5. Property details use a bottom sheet. 6. Never force
the board into an angled perspective to fit the screen.

The board should remain top-down on every screen size.

### 10.4 Small-screen board sizing

-   Preserve square board proportions.
-   Scale tile labels and building models together.
-   Keep building models from covering tile text.
-   If needed, allow the board area to scroll or zoom rather than
    distorting the board.
-   Ensure the player token remains visible at small sizes.

------------------------------------------------------------------------

## 11. Interaction states

Every interactive element needs the following visual states where
applicable:

  State      Appearance
  ---------- -----------------------------------------
  Default    White / neutral surface, thin border
  Hover      Slightly darker neutral surface
  Focus      Visible dark focus outline
  Pressed    Small downward movement or darker fill
  Disabled   Reduced contrast, no hover animation
  Loading    Small inline spinner or loading label
  Success    Small confirmation indicator
  Error      Clear inline error text
  Selected   Dark outline or pale neutral background

Do not use colour alone to communicate ownership or status. Pair colour
with a label, icon, player marker or text where practical.

------------------------------------------------------------------------

## 12. Sound and haptics

Sound should be optional and quiet by default.

Suggested sound categories: - Dice: short soft rattle. - Token movement:
very quiet tick or no sound. - Purchase: subtle confirmation. - Rent
payment: short low click. - House placement: soft placement sound. -
Hotel upgrade: slightly more distinctive confirmation. - Trade offer:
short notification. - Turn change: quiet cue. - Win: short restrained
success sequence.

Controls: - Sound toggle. - Persist mute preference using the existing
preference mechanism. - Do not autoplay loud audio. - Respect browser
audio restrictions. - Avoid using copyrighted game sound effects.

Haptics: - Optional short vibration for a turn notification on supported
mobile devices. - Do not vibrate for every tile movement or every chat
message.

------------------------------------------------------------------------

## 13. Accessibility and clarity

-   All buttons must have visible keyboard focus.
-   Interactive elements must be keyboard accessible.
-   Use semantic buttons and labels.
-   Dialogs must have clear titles and close controls.
-   Use sufficient text contrast.
-   Do not rely only on country colour to identify property ownership.
-   Provide readable labels for icons.
-   Respect reduced-motion preferences.
-   Ensure tile names and prices remain legible at supported viewport
    sizes.
-   Keep important state information available as text, not only as
    animation.

------------------------------------------------------------------------

## 14. Technical presentation guidance

This is a design specification, not a request to replace the existing
architecture.

The existing project already has: - `engine.js` for game rules and board
data. - `lib/app.js` for API handlers and snapshots. - `lib/store.js`
for room persistence. - `public/index.html` for the current interface
and client-side rendering. - `local.js` for local development. -
Existing board rendering, token positioning, building rendering,
dialogs, sound effects and event reactions.

### 14.1 Preserve the existing source of truth

-   Use the existing board data from `/api/board`.
-   Use the existing game snapshot for player, property, turn, dice,
    card, chat and trade state.
-   Do not create a second client-side version of game rules.
-   Do not calculate a different ownership state in the UI.
-   Do not hardcode a separate board layout that disagrees with the
    existing board order.
-   Do not simulate successful purchases, payments or trades before the
    game state confirms them.

### 14.2 Board rendering

The board should remain a DOM / CSS grid or an equivalent flat rendering
layer. The top-down board geometry should be deterministic.

3D buildings and tokens may use: - CSS 3D for simple miniature models,
or - lightweight Three.js objects where a true 3D model is useful.

Do not introduce a large 3D scene, physics engine or complex camera
system for this project.

The board coordinate system must be shared by: - Tile layout. - Building
placement. - Player token placement. - Tile selection. - Movement
animation.

### 14.3 Animation and state synchronisation

-   Animate only after observing a real state change.
-   Use the game snapshot as the final authority.
-   Prevent duplicate animations from repeated polling snapshots.
-   If a newer snapshot arrives while an animation is running, reconcile
    to the newest state.
-   Keep animation code separate from game rule code.
-   Avoid adding timers that change gameplay.
-   Do not make animation completion a prerequisite for saving a game
    action.

### 14.4 Performance

-   Keep 3D objects low-poly and lightweight.
-   Reuse building and token models.
-   Avoid rendering unnecessary 3D scenes for every tile.
-   Use CSS transitions for simple UI state changes.
-   Avoid large particle systems.
-   Keep the game responsive on ordinary laptops and phones.
-   Do not load large texture packs or high-resolution environment
    assets.

------------------------------------------------------------------------

## 15. Current project elements to retain

The redesign must preserve the current Statehopper game content and
existing mechanics.

### 15.1 Board and properties

-   64 board tiles.
-   12 countries.
-   State properties, airports, utilities, Surprise spaces, Tax spaces
    and corner spaces.
-   Existing property names, prices, group assignments and country
    colours.
-   Existing board order.

### 15.2 Players and rooms

-   2--6 players.
-   Room creation and joining.
-   Player names and player colours.
-   Host identity and host controls.
-   Room code.
-   Existing multiplayer state synchronisation.

### 15.3 Existing game flow

-   Lobby and game start.
-   Turn order.
-   Dice rolling.
-   Player movement.
-   Passing Start.
-   Property purchase or skip.
-   Rent.
-   Taxes.
-   Surprise cards.
-   Building houses and hotels.
-   Selling buildings.
-   Mortgages and lifting mortgages.
-   Trading.
-   Prison.
-   Vacation pot.
-   Debt resolution.
-   Bankruptcy.
-   Winner state.

### 15.4 Existing settings

Preserve the current settings and their current meanings: - Maximum
players. - Starting cash. - Double rent. - Vacation cash. - No prison
rent. - Mortgages. - Even building. - Random order.

------------------------------------------------------------------------

## 15.5 Visual correction based on the current screenshot

The current screenshot is too sparse in the wrong places and too faint in its ownership treatment. It has a lot of white space, but the board tiles are narrow and the text is wrapping vertically, making the board feel like a compressed spreadsheet rather than a polished board game.

Correct these issues:

- Make the board larger within the available viewport. It should be the visual centre of the game, not a small narrow column surrounded by oversized empty panels.
- Give the board a more balanced square footprint and keep each tile's label horizontal wherever possible.
- Increase tile dimensions or simplify tile content at small sizes rather than letting names break into one-character vertical stacks.
- Make ownership fills solid and saturated using the owner's player colour.
- Preserve each country's flag as the group marker on every relevant state.
- Give the central board area a deliberate purpose: dice, turn/event feedback and short game log, with compact typography.
- Keep chat and properties panels useful but compact; they should not consume large blank areas.
- Use a strong dark primary action for the current action, while secondary actions remain outlined.
- Add clearer hierarchy between tile names, prices, flags and building models.
- Do not add gradients, ornamental illustrations or heavy visual effects to compensate for the lack of hierarchy.

The intended result is closer to a premium, polished online board game: Richup-level clarity and colour strength, but with cleaner typography, better spacing, stronger board proportions and more deliberate interaction feedback. Do not copy Richup's exact interface or branding.

## 16. Suggested implementation order

This is an order for applying the design to the existing app, not a new
project build plan.

### Pass 1 --- Visual foundation

-   Replace the wood / themed background with a white or off-white
    background.
-   Establish typography, spacing, borders and neutral surfaces.
-   Remove all Monopoly branding and decorative visual assets.
-   Restyle buttons, inputs, dialogs and panels.

### Pass 2 --- True top-down board

-   Remove the current board tilt and perspective.
-   Keep the existing tile order and board data.
-   Make the board square and centred.
-   Ensure all tiles are visible and readable.
-   Reposition the board centre content.

### Pass 3 --- Ownership presentation

-   Add the light ownership tint to purchased properties.
-   Keep the full-strength country colour strip.
-   Add clear owner markers.
-   Add mortgaged visual state.
-   Synchronise the property sidebar with the board.

### Pass 4 --- 3D buildings and tokens

-   Refine house and hotel models.
-   Correct building placement for all four board edges.
-   Ensure tile text is not obscured.
-   Refine token scale and movement paths.
-   Keep the models lightweight.

### Pass 5 --- Event animations

-   Dice roll.
-   Token movement.
-   Purchase.
-   Rent and cash changes.
-   House placement.
-   Hotel upgrade.
-   Mortgage.
-   Trade.
-   Prison.
-   Vacation.
-   Bankruptcy.
-   Winner reveal.

### Pass 6 --- Responsive and accessibility pass

-   Desktop layout.
-   Tablet layout.
-   Mobile drawers and bottom sheets.
-   Keyboard focus.
-   Reduced motion.
-   Readability and contrast.
-   Performance check.

------------------------------------------------------------------------

## 17. Acceptance checklist

The design pass is complete only when all of the following are true:

### Visual

-   [ ] No Monopoly logo or Monopoly-branded visual assets remain.
-   [ ] The application uses a minimalist black-and-white visual system.
-   [ ] Country colours are used only as functional ownership/group
    indicators.
-   [ ] The board is true top-down with no perspective tilt.
-   [ ] The entire board is visible on supported desktop sizes.
-   [ ] The board uses thin, consistent lines and dividers.
-   [ ] Player, chat and property panels are visually secondary to the
    board.
-   [ ] The interface has no unnecessary decorative background scene.

### Ownership

-   [ ] Unowned properties are neutral white.
-   [ ] Owned properties receive a pale version of their group colour.
-   [ ] The country colour strip remains visible.
-   [ ] The sidebar uses the same ownership colours.
-   [ ] Mortgaged properties are visually distinct without losing their
    owner identity.
-   [ ] Ownership changes are reflected consistently across the board
    and panels.

### 3D objects

-   [ ] Houses appear when a player builds.
-   [ ] Up to four houses are displayed correctly.
-   [ ] A hotel replaces the four-house display at the fifth building
    level.
-   [ ] Buildings are positioned correctly on top, bottom, left and
    right edges.
-   [ ] Buildings do not cover tile names or prices.
-   [ ] Player tokens remain visible and follow the correct tile path.
-   [ ] Dice settle on the actual game result.

### Animation

-   [ ] Dice roll before token movement.
-   [ ] Token movement follows the board path.
-   [ ] Purchase changes the property ownership presentation.
-   [ ] Cash changes are clearly communicated.
-   [ ] House and hotel placement animations are distinct.
-   [ ] Trade changes update ownership visuals.
-   [ ] Prison, vacation, debt and bankruptcy states are visible.
-   [ ] Turn changes are easy to identify.
-   [ ] Reduced-motion mode is respected.
-   [ ] Animations never override or contradict the game state.

### Responsive and usability

-   [ ] Desktop board remains fully visible.
-   [ ] Mobile layout keeps the board top-down.
-   [ ] Chat and properties can be accessed on narrow screens.
-   [ ] All controls have clear enabled, disabled, hover and focus
    states.
-   [ ] Important information is readable without relying on colour or
    animation alone.

------------------------------------------------------------------------

## 18. Final direction

Statehopper should look like a minimalist digital tabletop built into a
modern web app.

The board is a clean, flat, top-down square made from precise lines.
Unowned spaces are white. Once a player buys a property, its tile
receives a subtle tint in that country's colour. Houses and hotels
appear as small 3D objects placed directly on the board. Player tokens
move around the perimeter. Dice, cash changes, trades and other game
events receive short, clear animations.

The surrounding interface stays quiet: compact player balances above,
chat to the side, properties on the other side, and a small contextual
action bar below.

**The design should make the game state instantly understandable. It
should never make the interface more complicated than the game itself.**
