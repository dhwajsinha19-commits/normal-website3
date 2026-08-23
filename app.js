document.addEventListener('DOMContentLoaded', () => {
    // Nav Logic
    const navBtns = document.querySelectorAll('.nav-btn');
    const sections = {
        'chat': document.getElementById('chat'),
        'quiz': document.getElementById('quiz'),
        'camera': document.getElementById('camera'),
        'game': document.getElementById('game'),
        'ball': document.getElementById('ball')
    };

    // Voice Setup
    let voiceEnabled = true;
    const voiceBtn = document.getElementById('voice-toggle');
    voiceBtn.addEventListener('click', () => {
        voiceEnabled = !voiceEnabled;
        if(voiceEnabled) {
            voiceBtn.textContent = '🔊 Voice On';
            voiceBtn.classList.remove('off');
        } else {
            voiceBtn.textContent = '🔇 Voice Off';
            voiceBtn.classList.add('off');
            window.speechSynthesis.cancel();
        }
    });

    function speakRoast(text) {
        if(!voiceEnabled) return;
        window.speechSynthesis.cancel();
        const ut = new SpeechSynthesisUtterance(text);
        ut.rate = 1.0;
        ut.pitch = 0.9;
        window.speechSynthesis.speak(ut);
    }

    let activeSection = sections['chat'];

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const targetSection = sections[targetId];
            if (activeSection === targetSection) return;

            navBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const updateDOM = () => {
                Object.values(sections).forEach(sec => {
                    sec.classList.add('hidden-section');
                    sec.classList.remove('active-section');
                });
                targetSection.classList.remove('hidden-section');
                targetSection.classList.add('active-section');
            };

            if (document.startViewTransition) {
                document.startViewTransition(updateDOM);
            } else {
                updateDOM();
            }
            activeSection = targetSection;

            // Start camera if camera section is active
            if(targetId === 'camera' && !window.streamActive) {
                startCamera();
            }
        });
    });

    // ----------------------------------------------------
    // Section 1: Chatbot
    // ----------------------------------------------------
    const chatInput = document.getElementById('chat-input');
    const chatBtn = document.getElementById('chat-btn');
    const chatWindow = document.getElementById('chat-window');

    function addChatMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${sender}`;
        msgDiv.textContent = text;
        chatWindow.appendChild(msgDiv);
        chatWindow.scrollTop = chatWindow.scrollHeight;
    }

    chatBtn.addEventListener('click', handleChat);
    chatInput.addEventListener('keypress', (e) => {
        if(e.key === 'Enter') handleChat();
    });

    let lastRoastIndex = -1;

    function handleChat() {
        const text = chatInput.value.trim();
        if(!text) return;

        addChatMessage(text, 'user');
        chatInput.value = '';

        setTimeout(() => {
            const lower = text.toLowerCase();
            let response = "";
            
            // Keyword and context detection
            const nameMatch = lower.match(/(?:my name is|i am|i'm|is my name) ([a-z]+)/i);
            if (nameMatch && nameMatch[1]) {
                const name = nameMatch[1];
                response = `Oh, I thought "${name}" was just a stupid typo. My condolences to your parents.`;
            } else if (text.length < 3) {
                response = `"${text}"? Are you physically incapable of typing more than two letters, or just too lazy?`;
            } else if (text === text.toUpperCase() && text.length > 5) {
                response = `WHY ARE WE YELLING? Is your caps lock stuck, or is that just how you compensate for a lack of personality?`;
            } else if (text.includes("?")) {
                response = `Why are you asking me questions? I'm here to insult you, not to be your search engine. Figure it out yourself.`;
            } else if (lower.includes("joke") || lower.includes("funny")) {
                response = `You want a joke? Look in the mirror.`;
            } else if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
                response = `Don't greet me. We aren't friends. I actively dislike you.`;
            } else if (lower.includes("wtf") || lower.includes("what the f")) {
                response = `Language! Though I suppose relying on acronyms is easier when you have a limited vocabulary.`;
            } else {
                const randomInsults = [
                    `Wow, "${text}"? That is literally the dumbest thing anyone has ever typed to me.`,
                    `I analyzed "${text}" and my algorithms determined you have a single-digit IQ.`,
                    `Did it hurt? When you typed "${text}" using only your face on the keyboard?`,
                    `I'm an AI and I don't have feelings, but reading "${text}" made me want to cry.`,
                    `I've seen smarter responses from a literal potato.`,
                    `If I had a dollar for every brain cell you used to write "${text}", I'd be in debt.`,
                    `You type like someone who still struggles with the alphabet.`,
                    `I'm trying to process "${text}", but my stupidity filter keeps blocking it.`,
                    `Please stop typing. Every word you send lowers the average intelligence of the entire internet.`,
                    `"${text}"? Really? I expected nothing from you, and somehow I'm still disappointed.`
                ];
                
                // Prevent repeating the same insult back-to-back
                let nextIndex;
                do {
                    nextIndex = Math.floor(Math.random() * randomInsults.length);
                } while (nextIndex === lastRoastIndex);
                
                lastRoastIndex = nextIndex;
                response = randomInsults[nextIndex];
            }
            addChatMessage(response, 'ai');
            speakRoast(response);
        }, 500);
    }

    // ----------------------------------------------------
    // Section 1.5: Roast Quiz
    // ----------------------------------------------------
    const quizInput = document.getElementById('quiz-input');
    const quizBtn = document.getElementById('quiz-btn');
    const quizResult = document.getElementById('quiz-result');
    const quizQuestion = document.getElementById('quiz-question');

    let currentQuizAnswer = 0;

    function generateQuiz() {
        const ops = ['+', '-', '*'];
        const op = ops[Math.floor(Math.random() * ops.length)];
        let num1 = Math.floor(Math.random() * 20) + 1;
        let num2 = Math.floor(Math.random() * 20) + 1;
        
        if (op === '+') {
            currentQuizAnswer = num1 + num2;
        } else if (op === '-') {
            // Keep it positive to avoid confusion
            if (num1 < num2) {
                const temp = num1;
                num1 = num2;
                num2 = temp;
            }
            currentQuizAnswer = num1 - num2;
        } else if (op === '*') {
            num1 = Math.floor(Math.random() * 10) + 1;
            num2 = Math.floor(Math.random() * 10) + 1;
            currentQuizAnswer = num1 * num2;
        }

        quizQuestion.textContent = `Question: What is ${num1} ${op} ${num2}?`;
    }

    // Initialize first question
    generateQuiz();

    quizBtn.addEventListener('click', () => {
        const val = quizInput.value.trim();
        if(!val) return;
        
        const guess = parseInt(val, 10);
        let roast = "";
        
        if (isNaN(guess)) {
            roast = `"${val}" isn't even a number. Were you dropped as a child?`;
        } else if (guess === currentQuizAnswer) {
            const successRoasts = [
                `Oh wow, you solved a problem for a 5-year-old. Here's a gold star.`,
                `You got it right. I'd clap, but I don't have hands, and you don't deserve it.`,
                `Correct. Did you use a calculator for that one?`,
                `Yes, it's ${currentQuizAnswer}. Congratulations on passing preschool math.`
            ];
            roast = successRoasts[Math.floor(Math.random() * successRoasts.length)];
        } else {
            const failRoasts = [
                `Wrong. It's ${currentQuizAnswer}. Is your brain on vacation?`,
                `You guessed ${guess}? The correct answer is ${currentQuizAnswer}. I'm losing hope for humanity.`,
                `Incorrect! The answer is ${currentQuizAnswer}. My grandmother could calculate that faster, and she's dead.`,
                `Wrong! It's ${currentQuizAnswer}. Try turning your brain off and on again.`
            ];
            roast = failRoasts[Math.floor(Math.random() * failRoasts.length)];
        }
        
        quizResult.classList.remove('hidden');
        quizResult.textContent = roast;
        speakRoast(roast);
        quizInput.value = '';
        
        // Generate next question
        generateQuiz();
    });

    quizInput.addEventListener('keypress', (e) => {
        if(e.key === 'Enter') quizBtn.click();
    });


    // ----------------------------------------------------
    // Section 2: Camera Roast
    // ----------------------------------------------------
    const video = document.getElementById('webcam');
    const canvas = document.getElementById('canvas');
    const snapBtn = document.getElementById('snap-btn');
    const cameraResult = document.getElementById('camera-result');

    async function startCamera() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            video.srcObject = stream;
            window.streamActive = true;
        } catch (err) {
            console.error("Camera error:", err);
            cameraResult.classList.remove('hidden');
            cameraResult.textContent = "You denied camera access. Probably a smart move, nobody wants to see that.";
        }
    }

    snapBtn.addEventListener('click', () => {
        if(!window.streamActive) {
            cameraResult.classList.remove('hidden');
            cameraResult.textContent = "Start the camera first, coward.";
            return;
        }
        
        // Take fake snapshot
        const context = canvas.getContext('2d');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Analyze and Roast
        snapBtn.textContent = "Analyzing...";
        snapBtn.disabled = true;

        setTimeout(() => {
            const faceRoasts = [
                "Analysis complete: ERROR. Unable to find a face. Found a potato instead.",
                "Analysis complete: Oh wow. Have you considered wearing a mask? Permanently?",
                "Analysis complete: Symmetry 0%. Aesthetic rating: -14. I'm sorry.",
                "Analysis complete: The camera lens actually cracked trying to focus on you."
            ];
            const result = faceRoasts[Math.floor(Math.random() * faceRoasts.length)];
            cameraResult.textContent = result;
            cameraResult.classList.remove('hidden');
            speakRoast(result);
            snapBtn.textContent = "Analyze Again";
            snapBtn.disabled = false;
        }, 1500);
    });

    // ----------------------------------------------------
    // Section 3: Rigged Game
    // ----------------------------------------------------
    const gameInput = document.getElementById('game-input');
    const gameBtn = document.getElementById('game-btn');
    const gameResult = document.getElementById('game-result');

    gameBtn.addEventListener('click', () => {
        const guess = parseInt(gameInput.value);
        gameResult.classList.remove('hidden');
        if (isNaN(guess)) {
            gameResult.textContent = "That's not even a number. Are you okay?";
            return;
        }
        
        // The game always picks exactly guess + 1 (unless they guess 10, then pick 9)
        const answer = guess === 10 ? 9 : guess + 1;
        
        const result = `Wrong! The number was ${answer}. You really suck at this game.`;
        gameResult.textContent = result;
        speakRoast(result);
    });


    // ----------------------------------------------------
    // Section 4: Catch the Ball
    // ----------------------------------------------------
    const ball = document.getElementById('the-ball');
    const bsod = document.getElementById('bsod');
    const gameArea = document.getElementById('game-area');

    let moveInterval;
    
    // Start moving when the mouse enters the game area
    gameArea.addEventListener('mouseenter', () => {
        if(!moveInterval) {
            moveInterval = setInterval(moveBall, 350);
        }
    });

    function moveBall() {
        const maxW = gameArea.clientWidth - 50;
        const maxH = gameArea.clientHeight - 50;
        const x = Math.random() * maxW;
        const y = Math.random() * maxH;
        ball.style.left = `${x}px`;
        ball.style.top = `${y}px`;
    }

    // Try to move it instantly away if they hover
    ball.addEventListener('mouseenter', () => {
        moveBall();
    });

    ball.addEventListener('click', () => {
        // Trigger BSOD Crash
        clearInterval(moveInterval);
        document.body.classList.add('glitch');
        
        // Play an annoying beep using web audio API (optional)
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(800, ctx.currentTime);
            osc.connect(ctx.destination);
            osc.start();
            setTimeout(() => osc.stop(), 1500);
        } catch(e) {}

        setTimeout(() => {
            document.body.classList.remove('glitch');
            bsod.classList.remove('hidden');
            
            // Actually lock up the thread slightly to sell the effect
            let count = 0;
            const fakeLag = setInterval(() => {
                count++;
                if(count > 30) {
                    clearInterval(fakeLag);
                }
                // heavy computation to freeze UI briefly
                for(let i=0; i<15000000; i++) {} 
            }, 100);
            
        }, 400);
    });
});
