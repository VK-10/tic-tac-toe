//stores the state of the game and all related conditions are checked here
function GameBoard() {
    const rows = 3
    const cols = 3
    const board = []

    for (let i = 0; i < rows; i++) {
        board[i] = [];
        for (let j = 0;  j < cols; j++) {
            board[i].push(Cell());
        }
    }

    const checkWinner = (row, col, player) => {
        const directions = [
            [0,1],
            [1,0],
            [1,1],
            [1,-1],
        ]

        for (let [dx,dy] of directions) {
            let count = 1;

            for (let dir of [-1,1]) {
                let r = row + dir * dx;
                let c = col + dir * dy;

                while (
                    r >= 0 && r < 3 && c >= 0 && c < 3 && board[r][c].getValue() === player) {
                        count++;
                        r+= dir * dx;
                        c+= dir * dy;
                }

            }

            if (count >= 3) return true;
        }

        return false;
    }

    const isBoardFull = () => {
        return board.every(row => row.every(cell => cell.getValue() !== null))
    }

    const getBoard = () => board;

    const markToken = (row,col,player) => {
        if (board[row][col].getValue() !== null) return [null, null];
        board[row][col].addToken(player);
        return [row, col];
    }

    const printBoard = () => {
        const boardWithCellValues = board.map((row) => row.map((cell) => cell.getValue()))
        console.log(boardWithCellValues);
    }

    
    return {
        getBoard,
        markToken,
        printBoard,
        checkWinner,
        isBoardFull
    }
}

function Cell() {
    let value = null;

    const addToken = (player) => {
        if (player === 'X'){
            value = 'X';
        }else {
            value = 'O'
        }
    }

    const getValue = () => value;

    return {
        addToken,
        getValue
    }

}

//GameCOntrol , who will play next, and what to do on Gameboard object
function GameController (
        playerOneName = "Player One",
        playerTwoName = "Player Two"
) {

    let board = GameBoard(); //board object

    const players = [
        {
            name : playerOneName,
            token : 'X'
        },
        {
            name : playerTwoName,
            token: 'O'
        }
    ];

    let isGameOver = false;

    const getIsGameOver = () => isGameOver; //it is returning nothing 

    let activePlayer = players[0];

    const switchPlayerTurn = () => {
        activePlayer = activePlayer === players[0] ? players[1] : players[0]; 
    };

    const getActivePlayer = () => activePlayer;

    const printNewRound = () => {
        board.printBoard();
        console.log(`${getActivePlayer().name}'s turn.`)
    };

    const resetGame = () => {
        const newBoard = GameBoard();
        board = newBoard;
        activePlayer = players[0];
        isGameOver = false;
        printNewRound();
    };

    const playRound = (row,col) => {
        if (isGameOver) return ;
        console.log(
            `Dropping ${getActivePlayer().name}'s token into row,col ${row},${col}...`    
        );

        const [r,c] = board.markToken(row,col,getActivePlayer().token);

        if (r == null  || c == null ) return;

        const player = getActivePlayer().token;

        if (board.checkWinner(r,c,player)) {
            console.log(`${getActivePlayer().name} wins!`);
            isGameOver = true;
            return;
        }

        switchPlayerTurn();
        printNewRound();

    };

    printNewRound();

    return {
        playRound,
        getActivePlayer,
        // getBoard: () => board.getBoard(), // when you have to change something in the array but why isnt this defeat hte purpose ???
        getGameBoard: () => board,
        getIsGameOver,
        resetGame

    };

}

function ScreenController() {
    const game = GameController();
    const playerTurnDiv = document.querySelector('.turn');
    const boardDiv = document.querySelector('.board');
    const resultDiv = document.querySelector('.result');
    const resetBtn = document.querySelector('.reset');

    resetBtn.addEventListener("click",() => {
        game.resetGame();
        updateScreen();
    })

    const updateScreen = () => {
        boardDiv.textContent = "";

        const gameboard = game.getGameBoard()
        const activePlayer = game.getActivePlayer();

        playerTurnDiv.textContent = `${activePlayer.name}'s turn...`

        

        gameboard.getBoard().forEach((row, rowIndex) => {
            row.forEach((cell, colIndex) => {
                const cellButton = document.createElement("button");
                cellButton.classList.add("cell");
                cellButton.dataset.row = rowIndex;
                cellButton.dataset.col = colIndex;
                cellButton.textContent = cell.getValue() || "";
                boardDiv.appendChild(cellButton);
            });
        });


        // if(game.getIsGameOver()) {
        //     const gameboard = game.getGameBoard();
        //     const activePlayer = game.getActivePlayer();
        //     const message= gameboard.isBoardFull() ? "It's a tie" : `${activePlayer.name} wins! `;

        //     resultDiv.textContent = message;
        // } else {
        //     resultDiv.textContent = "";
        // }

        if(game.getIsGameOver()) {
            const gameboard = game.getGameBoard(); 
            const activePlayer = game.getActivePlayer();
            const message = gameboard.isBoardFull() ? "It's a tie "  : `${activePlayer.name} wins!`; // its correct i guess ?        
            resultDiv.textContent = message
        } else {
            resultDiv.textContent = "";
        }
    }

    function clickHandlerBoard(e) {
        const selectedRow  = e.target.dataset.row;
        const selectedCol  = e.target.dataset.col;

        if (!selectedCol || !selectedRow || game.getIsGameOver()) return;

        game.playRound(Number(selectedRow), Number(selectedCol));
        updateScreen();
    }

    boardDiv.addEventListener("click", clickHandlerBoard);

    //initial Render
    updateScreen();

}

ScreenController();