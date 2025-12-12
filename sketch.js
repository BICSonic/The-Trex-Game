var PLAY = 1;
var END = 0;
var gameState = PLAY;

var trex, trex_running, trex_collided;
var ground, invisibleGround, groundImage;

var cloudsGroup, cloudImage;
var obstaclesGroup, obstacle1, obstacle2, obstacle3, obstacle4, obstacle5, obstacle6;

var score;

var gameOverImg, restartImg
var jumpSound, checkPointSound, dieSound


function preload() {
  trex_running = loadAnimation("trex1.png", "trex3.png", "trex4.png");
  trex_collided = loadAnimation("trex_collided.png");

  groundImage = loadImage("ground2.png");

  cloudImage = loadImage("cloud.png");

  obstacle1 = loadImage("obstacle1.png");
  obstacle2 = loadImage("obstacle2.png");
  obstacle3 = loadImage("obstacle3.png");
  obstacle4 = loadImage("obstacle4.png");
  obstacle5 = loadImage("obstacle5.png");
  obstacle6 = loadImage("obstacle6.png");

  restartImg = loadImage("restart.png")
  gameOverImg = loadImage("gameOver.png")

  //carregar sons
  jumpSound = loadSound("jump.mp3")
  dieSound = loadSound("die.mp3")
  checkPointSound = loadSound("checkPoint.mp3")
}

function setup() {
  //600, 200;
  var isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  if (isMobile) {
    canW = displayWidth
    canH = displayHeight
    createCanvas(displayWidth, displayHeight);
  } else {
    canW = windowWidth
    canH = windowHeight
    createCanvas(windowWidth, windowHeight);
  }

  trex = createSprite(canW - 550, canH - 20, 20, 50);
  trex.addAnimation("running", trex_running);
  trex.addAnimation("collided", trex_collided);
  trex.scale = 0.5;

  ground = createSprite(canW - 400, canH - 20, canW - 200, 20);
  ground.addImage("ground", groundImage);
  ground.x = ground.width / 2;

  gameOver = createSprite(canW / 2, canH / 2)
  gameOver.addImage(gameOverImg);

  restart = createSprite(canW / 2, canH / 2 + 40)
  restart.addImage(restartImg);

  gameOver.scale = 0.5;
  restart.scale = 0.5;


  invisibleGround = createSprite(canW - 400, canH - 10, canW - 200, 10);
  invisibleGround.visible = false;

  //criar grupos de obstáculos e nuvens
  obstaclesGroup = createGroup();
  cloudsGroup = createGroup();

  trex.setCollider("rectangle", 0, 0, 40, trex.height);
  trex.debug = false

  score = 0;

}

function draw() {

  background(180);
  //exibir pontuação
  text("Score: " + score, canW - 100, canH - 150);

  console.log("isto é ", gameState)


  if (gameState === PLAY) {
    //visibilidade false
    //mover o solo
    ground.velocityX = -(6 + 3 * score / 10);
    //pontuação
    score = score + Math.round(getFrameRate() / 60);
    if (score % 100 === 0 && score > 0) {
      checkPointSound.play()

    }
    if (ground.x < 0) {
      ground.x = ground.width / 2;
    }

    //pular quando a tecla de espaço for pressionada
    if (keyDown("space") && trex.y >= canH - 38.5) {
      trex.velocityY = -13;
      jumpSound.play()
    }
    if (touches.length > 0 && trex.y >= canH - 38.5) {
      trex.velocityY = -13;
      jumpSound.play()
      touches = []
    }
    //adicione gravidade
    trex.velocityY = trex.velocityY + 0.8

    //gerar as nuvens
    spawnClouds();

    //gerar obstáculos no solo
    spawnObstacles();

    if (obstaclesGroup.isTouching(trex)) {
      dieSound.play()
      gameState = END;
      //  trex.velocityY = -12;
      //  jumpSound.play()
    }

    //visibilidade do game over
    gameOver.visible = false;
    restart.visible = false;
  }
  else if (gameState === END) {
    //visibilidade true

    ground.velocityX = 0;
    trex.velocityY = 0

    //visibilidade do game over e restart
    gameOver.visible = true;
    restart.visible = true

    //mudar a animação do trex
    trex.changeAnimation("collided", trex_collided);

    //definir a vida útil dos objetos do jogo para que nunca sejam destruídos
    obstaclesGroup.setLifetimeEach(-1);
    cloudsGroup.setLifetimeEach(-1);

    obstaclesGroup.setVelocityXEach(0);
    cloudsGroup.setVelocityXEach(0);

    if (mousePressedOver(restart) || touches.length > 0) {
      reset()
      touches = []
    }
  }

  //impedir que o trex caia
  trex.collide(invisibleGround);


  drawSprites();
}

function reset() {
  gameState = PLAY;
  restart.visible = false
  gameOver.visible = false
  score = 0
  obstaclesGroup.destroyEach()
  cloudsGroup.destroyEach()
  trex.changeAnimation("running", trex_running);
}

function spawnObstacles() {
  if (frameCount % 60 === 0) {
    var obstacle = createSprite(canW, canH - 35, 10, 40);
    obstacle.velocityX = -(6 + 3 * score / 100)

    //gerar obstáculos aleatórios
    var rand = Math.round(random(1, 6));
    switch (rand) {
      case 1: obstacle.addImage(obstacle1);
        break;
      case 2: obstacle.addImage(obstacle2);
        break;
      case 3: obstacle.addImage(obstacle3);
        break;
      case 4: obstacle.addImage(obstacle4);
        break;
      case 5: obstacle.addImage(obstacle5);
        break;
      case 6: obstacle.addImage(obstacle6);
        break;
      default: break;
    }

    //atribuir escala e vida útil ao obstáculo           
    obstacle.scale = 0.5;
    obstacle.lifetime = canW - 500;

    //adicione cada obstáculo ao grupo
    obstaclesGroup.add(obstacle);
  }
}

function spawnClouds() {
  //escreva o código aqui para gerar as nuvens
  if (frameCount % 60 === 0) {
    cloud = createSprite(canW, canH - 100, 40, 10);
    cloud.y = Math.round(random(10, 60));
    cloud.addImage(cloudImage);
    cloud.scale = 0.5;
    cloud.velocityX = -(3 + 3 * score / 100);

    //atribuir tempo de vida à variável
    cloud.lifetime = canW - 400;

    //ajustar a profundidade
    cloud.depth = trex.depth;
    trex.depth = trex.depth + 1;

    //adicionando nuvem ao grupo
    cloudsGroup.add(cloud);
  }
}
