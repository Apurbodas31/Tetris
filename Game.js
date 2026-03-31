class Game{
    constructor(config){
        this.element = config.element;
        this.canvas = this.element.querySelector(".game-canvas");
        this.context = this.canvas.getContext("2d");

        this.gameBoardRow = 20;
        this.gameBoardCol = 12;
        this.boardOffsetX = 60;
        this.boardOffsetY = 36;
        this.unitSize = 24;
        this.score = 0;
        this.isGameOver = false;
        this.frame = 30;
        
        this.blockSize = 128;
        this.blocks = {
            cyan: 0,
            yellow: 1,
            purple: 2,
            green: 3,
            red: 4,
            blue: 5,
            orange: 6,
        };

        this.currentShape = {
            shape: null,
            index: 0
        };
        this.nextShape = {
            shape: null,
            index: 0
        };
        this.wait = true;
    }

    drawBlock(ctx, color, x, y) {
        const sx = this.blocks[color] * this.blockSize;
        const sy = 0;
        ctx.drawImage(
            sx, sy, this.blockSize, this.blockSize,
            x, y, this.unitSize, this.unitSize
        );
    }

    draw() {
        this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
        //this.context.strokeStyle = "white";
        //for (let i = 0; i < 4; i++) {
        //    for (let j = 0; j < 4; j++) {
        //        this.context.strokeRect(this.shapeBoxX + i * this.unitSize, this.shapeBoxY + j * this.unitSize, this.unitSize, this.unitSize);
        //    }
        //}

        //inner board nodes
        for (let i = 0; i < this.gameBoardRow; i++) {
            for (let j = 0; j < this.gameBoardCol; j++) {
                let x = this.boardOffsetX + this.unitSize + this.unitSize * j;
                let y = this.boardOffsetY + this.unitSize + this.unitSize * i;

                this.context.fillStyle = this.innerBoardNodes[i][j];
                if (this.isGameOver && this.innerBoardNodes[i][j] === this.innerBoardColor) {
                    this.context.fillStyle = "white";
                }
                this.context.strokeStyle = this.isGameOver ? "white" : this.innerBoardColor;
                this.context.fillRect(x, y, this.unitSize, this.unitSize);
                this.context.lineWidth = 2;
                this.context.strokeRect(x, y, this.unitSize, this.unitSize);
            }
        }

        //current shape
        this.context.fillStyle = this.currentShape.shape.color;
        const shapeYOffset = this.currentShape.shape.coord[this.currentShape.index][0][1];
        this.currentShape.shape.coord[this.currentShape.index].forEach(coord => {
            const shapeX = this.shapeBoxX + coord[0] * this.unitSize;
            const shapeY = this.shapeBoxY + coord[1] * this.unitSize;
            if(shapeY >= this.boardOffsetY){
                this.context.fillRect(shapeX, shapeY, this.unitSize, this.unitSize);
                this.context.strokeRect(shapeX, shapeY, this.unitSize, this.unitSize);
            }
        })

        //next shape
        let x = 448;
        let y = 84;

        this.context.strokeStyle = "black";
        this.context.fillStyle = "brown";
        this.context.fillRect(x - this.unitSize, y - this.unitSize*2, this.unitSize * 6, this.unitSize * 6);
        this.context.strokeRect(x - this.unitSize, y - this.unitSize * 2, this.unitSize * 6, this.unitSize * 6);

        this.context.fillStyle = "black";
        this.context.fillRect(x, y - this.unitSize, this.unitSize * 4, this.unitSize * 4);
        this.context.strokeRect(x, y - this.unitSize, this.unitSize * 4, this.unitSize * 4);

        this.context.fillStyle = this.nextShape.shape.color;
        this.nextShape.shape.coord[this.nextShape.index].forEach(coord => {
            this.context.fillRect(x + coord[0] * this.unitSize, 60 + coord[1] * this.unitSize, this.unitSize, this.unitSize);
            //this.spritesheet.onload = () => {
            //    this.drawBlock(this.context, "cyan", x + coord[0] * this.unitSize, 60 + coord[1] * this.unitSize);
            //};
            this.context.strokeRect(x + coord[0] * this.unitSize, 60 + coord[1] * this.unitSize, this.unitSize, this.unitSize);
        })

        this.gameBoard();
        if (this.isGameOver) {
            this.gameOver();
        }
    }

    gameBoard() {
        this.context.fillStyle = "brown";
        this.context.strokeStyle = "black";
        this.context.lineWidth = 4;
        //box border
        this.context.strokeRect(this.boardOffsetX, this.boardOffsetY, this.unitSize * (this.gameBoardCol + 2), this.unitSize * (this.gameBoardRow + 2));
        //vertical bars
        this.context.fillRect(this.boardOffsetX, this.boardOffsetY, this.unitSize, this.unitSize * (this.gameBoardRow+2));
        this.context.fillRect(this.boardOffsetX + this.unitSize * (this.gameBoardCol+1), this.boardOffsetY, this.unitSize, this.unitSize * (this.gameBoardRow + 2));
        //horizontal bars
        this.context.fillRect(this.boardOffsetX, this.boardOffsetY, this.unitSize * (this.gameBoardCol+1), this.unitSize);
        this.context.fillRect(this.boardOffsetX, this.boardOffsetY + this.unitSize * (this.gameBoardRow + 1), this.unitSize * (this.gameBoardCol + 1), this.unitSize);
        //score board
        let scoreX = 424;
        let scoreY = 204;

        this.context.fillStyle = "brown";
        this.context.strokeStyle = "black";
        this.context.lineWidth = 2;
        this.context.fillRect(scoreX, scoreY, this.unitSize * 6, this.unitSize * 4);
        this.context.strokeRect(scoreX, scoreY, this.unitSize * 6, this.unitSize * 4);

        this.context.fillStyle = "white";
        this.context.textBaseline = "middle";
        this.context.font = `bold 32px times new roman`;

        const scoreTitle = "~Score~";
        const scoreTitleText = this.context.measureText(scoreTitle);
        this.context.fillText(scoreTitle, scoreX + ((this.unitSize * 6 - scoreTitleText.width) / 2), scoreY + this.unitSize);

        const scoreValue = this.score.toString().padStart(8, '0');
        const scoreValueText = this.context.measureText(scoreValue);
        this.context.fillText(scoreValue, scoreX + ((this.unitSize * 6 - scoreValueText.width) / 2), scoreY + this.unitSize * 3);
    }

    gameOver() {
        this.context.fillStyle = "brown";

        const gameOverMsgBoxX = this.boardOffsetX;
        const gameOverMsgBoxY = this.boardOffsetY + this.unitSize * (((this.gameBoardRow - 6) / 2) + 1);
        this.context.fillRect(gameOverMsgBoxX, gameOverMsgBoxY, (this.gameBoardCol + 2) * this.unitSize, 6 * this.unitSize);

        this.context.fillStyle = "white";
        this.context.textBaseline = "middle";

        this.context.font = `bold 40px times new roman`;
        const gameOverMsg = "GAMEOVER";
        const gameOverMsgText = this.context.measureText(gameOverMsg);
        this.context.fillText(gameOverMsg, gameOverMsgBoxX + ((this.gameBoardCol + 2) * this.unitSize - gameOverMsgText.width) / 2, gameOverMsgBoxY + this.unitSize * 2);

        this.context.font = `bold 20px times new roman`;
        const restartMsg = `PRESS "R" TO RESTART`;
        const restartMsgText = this.context.measureText(restartMsg);
        this.context.fillText(restartMsg, gameOverMsgBoxX + ((this.gameBoardCol + 2) * this.unitSize - restartMsgText.width) / 2, gameOverMsgBoxY + this.unitSize * 4);
    }

    randomShapeGen() {
        const shapeId = Math.floor(Math.random() * 7);
        const shapeIndex = Math.floor(Math.random() * 4);
        const shape = Shapes[ShapeList[shapeId]];
        //shape.coord[shapeIndex] = shape.coord[shapeIndex].sort((a, b) => {
        //    return a[1] - b[1];
        //})
        return {
            shape: shape,
            index: shapeIndex
        }
    }

    gameloop() {
        let count = this.frame;
        const step = () => {
            this.draw();
            if (count === 0) {
                this.input("ArrowDown");
                count = this.frame;
            }

            requestAnimationFrame(() => {
                count--;
                step();
            })
        }
        step();
    }

    keyPress() {
        let upActive = false;
        document.addEventListener("keydown", (e) => {
            if (!upActive) {
                if (e.code === "ArrowLeft" || e.code === "ArrowRight" || e.code === "ArrowUp" || e.code === "ArrowDown") {
                    if (!this.isGameOver) {
                        this.input(e.code);
                    }
                }
                if (e.code === "ArrowUp") {
                    upActive = true;
                }
                if (this.isGameOver && e.code === "KeyR") {
                    this.isGameOver = false;
                    this.setGame();
                }
            }
        })
        document.addEventListener("keyup", (e) => {
            if (upActive) {
                upActive = false;
            }
        })
    }

    input(key) {
        if (key === "ArrowUp" && this.canChangeShape()) {
            this.currentShape.index += 1;
            this.currentShape.index = this.currentShape.index < 4 ? this.currentShape.index : 0;
            this.setCollisionFlags();
            if (!this.collisionFlags.down) {
                this.wait = true;
            }
        } else if (key === "ArrowLeft") {
            if (!this.collisionFlags.left) {
                this.shapeBoxX -= this.unitSize;
            }
            this.setCollisionFlags();
            if (this.collisionFlags.down) {
                this.collisionFlags.left = true;
            } else {
                this.wait = true;
            }
        } else if (key === "ArrowRight") {
            if (!this.collisionFlags.right) {
                this.shapeBoxX += this.unitSize;
            }
            this.setCollisionFlags();
            if (this.collisionFlags.down) {
                this.collisionFlags.right = true;
            } else {
                this.wait = true;
            }
        } else if (key === "ArrowDown" && !this.collisionFlags.down) {
            if (!this.collisionFlags.down) {
                this.shapeBoxY += this.unitSize;
            }
            this.setCollisionFlags();
            if (this.collisionFlags.down && !this.isGameOver) {
                this.wait = false;
                setTimeout(() => {
                    if (!this.wait) {
                        this.changeShape();
                        this.setCollisionFlags();
                    }
                }, 300);
            }
        }
    }

    setCollisionFlags() {
        this.collisionFlags.left = false;
        this.collisionFlags.right = false;
        this.collisionFlags.down = false;

        for (let i = 0; i < 4; i++) {
            let coord = this.currentShape.shape.coord[this.currentShape.index][i];
            let xMin = this.shapeBoxX + coord[0] * this.unitSize;
            let yMin = this.shapeBoxY + coord[1] * this.unitSize;
            let nodeRow = ((yMin - this.boardOffsetY) / this.unitSize) - 1;
            let nodeCol = ((xMin - this.boardOffsetX) / this.unitSize) - 1;
            /*console.log(nodeRow, nodeCol);*/
            if(nodeRow >= 0){
                //left node collision
                let leftNode = nodeCol - 1;
                if (leftNode >= 0) {
                    if (this.innerBoardNodes[nodeRow][leftNode] !== this.innerBoardColor) {
                        this.collisionFlags.left = true;
                    }
                } else {
                    this.collisionFlags.left = true;
                }
                //right node collision
                let rightNode = nodeCol + 1;
                if (rightNode < this.gameBoardCol && nodeRow >= 0) {
                    if (this.innerBoardNodes[nodeRow][rightNode] !== this.innerBoardColor) {
                        this.collisionFlags.right = true;
                    }
                } else {
                    this.collisionFlags.right = true;
                }
                //under node collision
                let underNode = nodeRow + 1;
                if (underNode < this.gameBoardRow && nodeRow >= 0) {
                    if (this.innerBoardNodes[underNode][nodeCol] !== this.innerBoardColor) {
                        this.collisionFlags.down = true;
                    }
                } else {
                    this.collisionFlags.down = true;
                }
            }

            //game over check
            if (nodeRow < 0 && this.collisionFlags.down) {
                this.isGameOver = true;
            }
        }
    }

    changeShape() {
        this.nodeOverlap();
        this.currentShape = this.nextShape;
        this.shapeBoxX = this.boardOffsetX + this.unitSize * 5;
        this.shapeBoxY = this.boardOffsetY - this.unitSize * 3;
        this.removeFilledLine();
        this.nextShape = this.randomShapeGen();
    }

    canChangeShape() {
        let leftWallX = this.boardOffsetX + this.unitSize;
        let rightWallX = this.boardOffsetX + this.unitSize * (this.gameBoardCol + 1);
        let ceilY = this.boardOffsetY + this.unitSize;
        let floorY = this.boardOffsetY + this.unitSize * (this.gameBoardRow + 1);
        let boxXMax = this.shapeBoxX + this.unitSize * 3;
        let boxYMax = this.shapeBoxY + this.unitSize * 3;
        if (this.currentShape.shape === Shapes.I_Shape) {
            boxXMax = boxXMax + this.unitSize;
            boxYMax = boxYMax + this.unitSize;
        }
        //wall collision
        if (this.shapeBoxX < leftWallX || boxXMax > rightWallX || boxYMax > floorY || this.shapeBoxY < ceilY) {
            return false;
        } else {
            //shape collision
            let topLeftRow = ((this.shapeBoxY - this.boardOffsetY) / this.unitSize) - 1;
            let topLeftCol = ((this.shapeBoxX - this.boardOffsetX) / this.unitSize) - 1;
            let size = 3;
            if (this.currentShape.shape === Shapes.I_Shape) {
                size += 1;
            }
            for (let i = 0; i < size; i++) {
                for (let j = 0; j < size; j++) {
                    if (this.innerBoardNodes[topLeftRow + i][topLeftCol + j] !== this.innerBoardColor) {
                        return false;
                    }
                }
            }
        }
        return true;
    }

    nodeOverlap() {
        for (let i = 0; i < 4; i++) {
            let coord = this.currentShape.shape.coord[this.currentShape.index][i];
            let x = this.shapeBoxX + coord[0] * this.unitSize;
            let y = this.shapeBoxY + coord[1] * this.unitSize;
            let nodeRow = ((y - this.boardOffsetY) / this.unitSize) - 1;
            let nodeCol = ((x - this.boardOffsetX) / this.unitSize) - 1;
            if (nodeRow >= 0) {
                this.innerBoardNodes[nodeRow][nodeCol] = this.currentShape.shape.color;
            }
        }
    }

    removeFilledLine() {
        let matchedIndexes = [];
        for (let i = 0; i < this.gameBoardRow; i++) {
            let count = 0;
            for (let j = 0; j < this.gameBoardCol; j++) {
                if (this.innerBoardNodes[i][j] === this.innerBoardColor) {
                    continue;
                }
                count++;
            }
            if (count === this.gameBoardCol) {
                matchedIndexes.push(i);
            }
        }
        if (matchedIndexes.length > 0) {
            for (let i = 0; i < matchedIndexes.length; i++) {
                for (let j = 0; j < this.gameBoardCol; j++) {
                    this.innerBoardNodes[matchedIndexes[i]][j] = "white";
                }
            }
            
            setTimeout(() => {
                for (let i = 0; i < matchedIndexes.length; i++) {
                    this.innerBoardNodes.splice(matchedIndexes[i], 1);
                    let row = [];
                    for (let j = 0; j < this.gameBoardCol; j++) {
                        row.push(this.innerBoardColor);
                    }
                    this.innerBoardNodes.unshift(row);
                }
            }, 200);

            this.score += matchedIndexes.length * 100;
            if (matchedIndexes.length >= 4) {
                this.score += 100;
            }
        }
    }

    setGame() {
        this.currentShape = this.randomShapeGen();
        this.nextShape = this.randomShapeGen();

        this.shapeBoxX = this.boardOffsetX + this.unitSize * 5;
        this.shapeBoxY = this.boardOffsetY - this.unitSize * 3;

        this.innerBoardNodes = [];
        this.innerBoardColor = "black";
        for (let i = 0; i < this.gameBoardRow; i++) {
            let row = [];
            for (let j = 0; j < this.gameBoardCol; j++) {
                row.push(this.innerBoardColor);
            }
            this.innerBoardNodes.push(row);
        }

        this.score = 0;
        this.collisionFlags = {
            left: false,
            right: false,
            down: false
        }
    }

    init() {
        this.setGame();
        this.gameloop();
        this.keyPress();
    }
}
