class Load extends Phaser.Scene {
    constructor() {
        super("loadScene");
    }

    preload() {
        this.load.setPath("./assets/");

        // Load characters spritesheet
       // this.load.atlas("platformer_characters", "tilemap-characters-packed.png", "tilemap-characters-packed.json");
       this.load.image("char", "platformerchar_default.png");

       this.load.image("charWalk1", "platformerchar_walk1.png");
       this.load.image("charWalk2", "platformerchar_walk2.png");
       this.load.image("charJump", "platformerchar_jump.png");

       this.load.image("platform", "movingplatform.png");

        // Load tilemap information
       this.load.image("tilemap_tiles", "platformPack_tilesheet.png");                           // Packed tilemap
       this.load.tilemapTiledJSON("platformer-level-1-IdlingInception", "platformer-level-1-IdlingInception.tmj");   // Tilemap in JSON

        // Load the tilemap as a spritesheet
        this.load.spritesheet("tilemap_sheet", "platformPack_tilesheet.png", {
            frameWidth: 32,
            frameHeight: 32
        });

        // Oooh, fancy. A multi atlas is a texture atlas which has the textures spread
        // across multiple png files, so as to keep their size small for use with
        // lower resource devices (like mobile phones).
        // kenny-particles.json internally has a list of the png files
        // The multiatlas was created using TexturePacker and the Kenny
        // Particle Pack asset pack.
        this.load.multiatlas("kenny-particles", "kenny-particles.json");

        this.load.audio("ambiance", "ES_Ambience, Underground, Cave, Water, Dripping, Flowing 05 - Epidemic Sound.mp3");
        this.load.audio("music", "ES_This Makes Everything Better - Sarah, the Illstrumentalist.mp3");
        this.load.audio("footsteps", "ES_Footsteps, Human, Jump Into Muddy Puddle - Epidemic Sound.mp3");
        this.load.audio("jump", "ES_Shovel, Spade, Dig Into Ground, Single 03 - Epidemic Sound.mp3");
        this.load.audio("success", "ES_Games, Video, Ascending, Positive - Epidemic Sound.mp3");
        this.load.audio("coin", "ES_Ring, Gemstone, Medium 02 - Epidemic Sound.mp3");
        this.load.audio("powerup", "ES_Bass Riser, Whoop 03 - Epidemic Sound.mp3");
    }

    create() {
        this.anims.create({
            key: 'walk',
            frames: [{key: "char"}, {key:"charWalk1"},  {key:"char"}, {key:"charWalk2"}],
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: 'idle',
            frames: [
                { key: "char" }
            ],
            repeat: -1
        });

        this.anims.create({
            key: 'jump',
            frames: [{key: "charJump"}]
        });

         // ...and pass to the next Scene
         this.scene.start("platformerScene");
    }

    // Never get here since a new scene is started in create()
    update() {
    }
}