# Space Invaders

A complete implementation of the classic Space Invaders arcade game with all base game functionality.

## Features

### Core Gameplay
- **Player Ship**: Controllable spaceship at the bottom of the screen
- **Movement**: Smooth left/right movement with arrow keys
- **Shooting**: Fire bullets with spacebar to destroy aliens
- **Multiple Lives**: Start with 3 lives
- **Progressive Difficulty**: Game gets harder with each level

### Enemies
- **5 Rows of Aliens**: 55 aliens in total per level
- **Formation Movement**: Aliens move in formation, side-to-side
- **Downward Advancement**: Aliens drop down when reaching screen edges
- **Alien Shooting**: Bottom-most aliens in each column can shoot back
- **Multiple Alien Types**: Different aliens worth different points (10, 20, 30 points)

### Defense
- **4 Protective Shields**: Destructible barriers that protect the player
- **Shield Degradation**: Both player and alien bullets destroy shield blocks
- **Classic Shield Shape**: Traditional Space Invaders shield design

### Game Systems
- **Score System**: Earn points for each alien destroyed
- **Lives System**: Lose a life when hit by alien bullets
- **Level System**: Progress to harder levels when all aliens are destroyed
- **Pause Function**: Press 'P' to pause/unpause the game

### Win/Lose Conditions
- **Win**: Destroy all aliens to complete a level
- **Lose**: Game over when:
  - All lives are lost
  - Aliens reach the player's position

### Visual Features
- **Retro Aesthetic**: Classic arcade-style graphics
- **Color-Coded Aliens**: Different alien types have different colors
- **Starfield Background**: Animated star field for depth
- **Glowing Effects**: Neon-style UI with glow effects
- **Smooth Animations**: 60 FPS gameplay

## Controls

- **Arrow Left**: Move ship left
- **Arrow Right**: Move ship right
- **Spacebar**: Shoot
- **P**: Pause/Resume game

## How to Play

1. Open `index.html` in a web browser
2. Use arrow keys to move your ship left and right
3. Press spacebar to shoot at the aliens
4. Destroy all aliens to advance to the next level
5. Avoid alien bullets and prevent aliens from reaching you
6. Use shields for protection (they can be destroyed)
7. Try to achieve the highest score possible!

## Game Mechanics

### Alien Movement
- Aliens move as a group from side to side
- When they reach the edge, they move down and reverse direction
- Movement speed increases with each level

### Alien Shooting
- Only the bottom-most alien in each column can shoot
- Shooting frequency increases with level
- Alien bullets destroy shield blocks

### Scoring
- Bottom row aliens (cyan): 10 points
- Middle rows aliens (magenta): 20 points
- Top row aliens (red): 30 points

### Shields
- 4 shields positioned between player and aliens
- Shields are made of destructible blocks
- Both player and alien bullets destroy shield blocks
- Classic arch shape with gaps at the bottom

## Technical Details

- Built with vanilla JavaScript and HTML5 Canvas
- No external dependencies
- Responsive canvas-based rendering
- Efficient collision detection
- State-based game management

## Files

- `index.html`: Main HTML structure
- `style.css`: Styling and UI design
- `game.js`: Complete game logic and mechanics
- `README.md`: This file

Enjoy the game!
