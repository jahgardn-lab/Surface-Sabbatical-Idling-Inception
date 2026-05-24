class Platformer extends Phaser.Scene {
    constructor() {
        super("platformerScene");
    }

    init() {
        // variables and settings
        this.ACCELERATION = 350;
        this.DRAG = 400;    // DRAG < ACCELERATION = icy slide
        this.physics.world.gravity.y = 1100;
        this.JUMP_VELOCITY = -600;
        this.PARTICLE_VELOCITY = 40;
        this.SCALE = 1.5;
    }

    create() {
        // Create a new tilemap game object which uses 18x18 pixel tiles, and is
        // 45 tiles wide and 25 tiles tall.
        this.map = this.add.tilemap("platformer-level-1-IdlingInception", 18, 18, 25, 45);

        // Add a tileset to the map
        // First parameter: name we gave the tileset in Tiled
        // Second parameter: key for the tilesheet (from this.load.image in Load.js)
        this.tileset = this.map.addTilesetImage("platformPack_tilesheet", "tilemap_tiles");

        this.physics.world.setBounds(0,0, this.map.widthInPixels, this.map.heightInPixels);

        // Create a layer
        this.backgroundLayer = this.map.createLayer("Background", this.tileset, 0, 0);
        this.groundLayer = this.map.createLayer("Platforms", this.tileset, 0, 0);
        this.detailLayer = this.map.createLayer("Details", this.tileset, 0, 0);

        
        // Make it collidable
        this.groundLayer.setCollisionByProperty({
            collide: true,
        });
        

        // Find coins in the "Objects" layer in Phaser
        // Look for them by finding objects with the name "coin"
        // Assign the coin texture from the tilemap_sheet sprite sheet
        // Phaser docs:
        // https://newdocs.phaser.io/docs/3.80.0/focus/Phaser.Tilemaps.Tilemap-createFromObjects
       this.spawn = this.map.createFromObjects("Objects", {
            name: "spawn",
            key: "tilemap_sheet",
            frame: 312
        });

        this.coins = this.map.createFromObjects("Objects", {
            name: "coin",
            key: "tilemap_sheet",
            frame: 229
        });

        this.powerup = this.map.createFromObjects("Objects", {
            name: "powerup",
            key: "tilemap_sheet",
            frame: 333
        });

        this.end = this.map.createFromObjects("End", {
            name: "end",
            key: "tilemap_sheet",
        });
        //this.end.setVisible("false");
        this.endLayer = this.map.getObjectLayer('End');
        this.endLayer.visible = false;
        this.end[0].visible = false;
        
        // Since createFromObjects returns an array of regular Sprites, we need to convert 
        // them into Arcade Physics sprites (STATIC_BODY, so they don't move) 
        this.physics.world.enable(this.coins, Phaser.Physics.Arcade.STATIC_BODY);
        this.physics.world.enable(this.end, Phaser.Physics.Arcade.STATIC_BODY);
        this.physics.world.enable(this.powerup, Phaser.Physics.Arcade.STATIC_BODY);

        // Create a Phaser group out of the array this.coins
        // This will be used for collision detection below.
        this.coinGroup = this.add.group(this.coins);
        this.upGroup = this.add.group(this.powerup);
        this.endGroup = this.add.group(this.end);

        this.playerSpawn = this.spawn[0];

        this.spawnX = this.playerSpawn.x; 
        this.spawnY = this.playerSpawn.y;

        // set up player avatar
        my.sprite.player = this.physics.add.sprite(this.spawnX, this.spawnY, "char");
        my.sprite.player.setCollideWorldBounds(true);
        my.sprite.player.setScale(1.75);

        // Enable collision handling
        this.physics.add.collider(my.sprite.player, this.groundLayer);

        this.physics.add.overlap(my.sprite.player, this.powerup, this.collectPowerUp, null, this);
        this.physics.add.overlap(my.sprite.player, this.end, this.getToEnd, null, this);

        this.coinSFX = this.sound.add("coin");
   
       // this.physics.add.overlap(my.sprite.player, this.powerup, this.collectPowerUp, null, this);
       this.physics.add.overlap(my.sprite.player, this.coinGroup, (obj1, obj2) => {
            this.coinSFX.play();
            obj2.destroy(); // remove coin on overlap
        });
       
        // set up Phaser-provided cursor key input
        cursors = this.input.keyboard.createCursorKeys();

        this.rKey = this.input.keyboard.addKey('R');

        // movement vfx
        my.vfx.walking = this.add.particles(0, 0, "kenny-particles", {
            frame: ['muzzle_03.png', 'muzzle_05.png'],
            random: true,
            scale: {start: 0.02, end: 0.06},
            maxAliveParticles: 6,
            lifespan: 50,
            alpha: {start: 1, end: 0.1}, 
        });

        my.vfx.walking.stop();
        
        this.cameras.main.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
        this.cameras.main.startFollow(my.sprite.player, true, 0.5, 0.5); // (target, [,roundPixels][,lerpX][,lerpY])
        this.cameras.main.setDeadzone(50, 50);
        this.cameras.main.setZoom(this.SCALE);     

        this.walkSFX = this.sound.add("footsteps");
        this.walkSFX.volume = 0.25;
        this.walkSFX.rate = 1.5;

        this.jumpSFX = this.sound.add("jump");

        this.powerupSFX = this.sound.add("powerup");
        this.endSFX = this.sound.add("success");

        this.ambiance = this.sound.add("ambiance");
        this.ambiance.play({volume: 0.2});

        this.music = this.sound.add("music");
        this.music.play({volume: 0.25});
    }

    collectPowerUp(player, powerUp) {
        this.powerupSFX.play({rate: 2});
        powerUp.destroy(); 

        this.physics.world.gravity.y = this.physics.world.gravity.y/2;

        this.time.delayedCall(5000, () => {
            this.physics.world.gravity.y = this.physics.world.gravity.y*2; 
        }, [], this);
    }

    getToEnd(player, end){
        if(!this.endSFX.isPlaying){
            this.endSFX.play();
        }

        this.time.delayedCall(1000, () => {
            this.sound.stopAll();
            this.scene.restart();
        }, [], this);
    
    }

    update() {
        if(cursors.left.isDown) {
            my.sprite.player.setAccelerationX(-this.ACCELERATION);
           // my.sprite.player.resetFlip();
            my.sprite.player.setFlip(true, false);
            my.sprite.player.anims.play('walk', true);
            my.vfx.walking.startFollow(my.sprite.player, my.sprite.player.displayWidth/2-10, my.sprite.player.displayHeight/2-5, false);
            my.vfx.walking.setParticleSpeed(this.PARTICLE_VELOCITY, 0);

            if (my.sprite.player.body.blocked.down) {

                my.vfx.walking.start();

            }

             if (!this.walkSFX.isPlaying) {
                this.walkSFX.play({ loop: true }); 
            }

        } else if(cursors.right.isDown) {
            my.sprite.player.setAccelerationX(this.ACCELERATION);
            my.sprite.player.resetFlip();
            //my.sprite.player.setFlip(true, false);
            my.sprite.player.anims.play('walk', true);
            my.vfx.walking.startFollow(my.sprite.player, my.sprite.player.displayWidth/2-10, my.sprite.player.displayHeight/2-5, false);
            my.vfx.walking.setParticleSpeed(this.PARTICLE_VELOCITY, 0);

            if (my.sprite.player.body.blocked.down) {

                my.vfx.walking.start();

            }

            if (!this.walkSFX.isPlaying) {
                this.walkSFX.play({ loop: true }); 
            }


        } else {
            // Set acceleration to 0 and have DRAG take over
            my.sprite.player.setAccelerationX(0);
            my.sprite.player.setDragX(this.DRAG);
            my.sprite.player.anims.play('idle');
            my.vfx.walking.stop();
            this.walkSFX.stop();
        }

        // player jump
        // note that we need body.blocked rather than body.touching b/c the former applies to tilemap tiles and the latter to the "ground"
        if(!my.sprite.player.body.blocked.down) {
            if(!this.jumpSFX.isPlaying){
                this.jumpSFX.play({volume: 0.1});
            }
          my.sprite.player.anims.play('jump');
        }
        if(my.sprite.player.body.blocked.down && Phaser.Input.Keyboard.JustDown(cursors.up)) {
            my.sprite.player.body.setVelocityY(this.JUMP_VELOCITY);
        }

        if(Phaser.Input.Keyboard.JustDown(this.rKey)) {
            this.sound.stopAll();
            this.scene.restart();
        }
    }
}