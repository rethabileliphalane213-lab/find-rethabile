import mtnRank from "../picures/Park Central Taxi Rank Market Vista.png";
import Rethabile from "../picures/this-one-output.png"
import backgroundSound from "../sound/bg-sound-01.mp3"
import winSound from "../sound/win-song.mp3"
import loseSound from "../sound/lose-sound.mp3"
import Complete from "./gameComponent"


import { useState, useEffect,useRef } from "react";

function Game({data,beginGame, setBeginGame}) {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const backgroundAudio = useRef(new Audio(backgroundSound));
    backgroundAudio.current.volume=0.15
    const winAudio = useRef(new Audio(winSound));
    const loseAudio=useRef(new Audio(loseSound));


   
    const [timeLeft, setTimeLeft] = useState(60);
    const [isLevelComlete,setIsLevelComplete]=useState(false)
    const [levelLost,setLevelLost]=useState(false)
    const [level,setLevel]=useState(1)
    const [notification,setNotification]=useState({
        error:"",
        success:"" 
    })

   const levelData = data.filter(d => Number(d.level) === level)
    const gameslevels=data.map(d=>d.level)
  const maxLevel=Math.max(...gameslevels)
 
useEffect(() => {
    if (!notification.error && !notification.success) {
        return;
    }

    const timer = setTimeout(() => {
        setNotification({
            error: "",
            success: ""
        });
    }, 2000);

    return () => clearTimeout(timer);

}, [notification]);


    
useEffect(() => {
    if (!beginGame || levelLost || isLevelComlete) {
        return;
    }

    if (timeLeft <= 0) {
        setLevelLost(true);

        const audio = loseAudio.current;
        audio.currentTime = 0;
        audio.play().catch(error => {
            console.log("Lose audio could not play:", error);
        });

        return;
    }

    const timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => {
        clearInterval(timer);
    };

}, [timeLeft, beginGame, levelLost, isLevelComlete]);





useEffect(() => {
    const audio = backgroundAudio.current;

   if (beginGame && !isLevelComlete && !levelLost) {

        audio.loop = true;
        audio.play().catch(error => {
            console.log("Background audio could not play:", error);
        });
    } else {
        audio.pause();
    }

    return () => {
        audio.pause();
    };
}, [beginGame, isLevelComlete, levelLost]);


function playBackgroundMusic() {
    backgroundAudio.current.loop = true;
    backgroundAudio.current.currentTime = 2;
    backgroundAudio.current.play().catch(error => {
        console.log("Background audio could not play:", error);
    });
}


function restartGame() {
    winAudio.current.pause();
    winAudio.current.currentTime = 0;
setLevel(level+1)
    setTimeLeft(60);
    setIsLevelComplete(false);
    setNotification({
        error: "",
        success: ""
    });
    setBeginGame(true);
    playBackgroundMusic();
}



    function start() {
        setBeginGame(true);
        playBackgroundMusic();
    }
 async function handleImageClick(e) {
    if(isLevelComlete){
        return
    }
    const rect = e.currentTarget.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const xPercentage = Math.floor((x / rect.width) * 100)
    const yPercentage = Math.floor((y / rect.height) * 100);

    try{
        const response=await fetch(`${backendUrl}/complete`,{
            method:"POST",
             headers: {
                    "Content-Type": "application/json"
                },
            body:JSON.stringify({
                level:level,
                x_cordinates:xPercentage,
                y_cordinates:yPercentage
            })
        })
        const data=await response.json()
         if (!response.ok || data.error) {
           setNotification({
            error:data.error||"Failed to confirm Rethabile's location",
            success:""
           })
           console.log("Failed to confirm his location becouse",data.error)
            return;
        }
     
        if (data.success) {
            setNotification({
                success:data.success,
                error:""
            })
        setIsLevelComplete(true)
           winAudio.current.currentTime = 0;
    winAudio.current.play();
    setTimeout(() => {
    winAudio.current.pause();
    winAudio.current.currentTime = 0;
}, 9999);
            return
        }

    }catch(e){
        console.log(e)
    }
 
    console.log("X coordinate:", xPercentage);
    console.log("Y coordinate:", yPercentage);
}

let gameNotificaction;

if (notification.error) {
    gameNotificaction = (
        <h3 className="font-semibold text-red-600">
            {notification.error}
        </h3>
    );
}

if (notification.success) {
    gameNotificaction = (
        <h3 className="font-semibold text-green-600">
            {notification.success}
        </h3>
    );
}

if(level===maxLevel){
      return (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#090909] text-white">

            <div className="text-7xl mb-6">
                🏆
            </div>

            <h1 className="text-5xl font-extrabold text-yellow-400">
                ALL LEVELS COMPLETE!
            </h1>

            <p className="mt-5 text-lg text-yellow-100">
                Congratulations! You found Rethabile!
            </p>

            <div className="mt-8 rounded-xl border border-yellow-500/50 bg-yellow-500/10 px-8 py-4">
                <p className="font-bold tracking-widest text-yellow-400">
                    CHAMPION STATUS UNLOCKED
                </p>
            </div>

            <p className="mt-8 text-sm text-gray-400">
                More levels coming soon...
            </p>

        </div>
    );
}

   return (
    
    <div className="min-h-screen w-full bg-black overflow-x-hidden">

        <div className="left-0 top-0 z-20 flex w-full items-center justify-between bg-white px-5 py-3 shadow-md">
            <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                    Do You See{" "}
                    <span className="text-green-600">Rethabile?</span>
                </h2>

                <p className="text-sm text-slate-500">
                    Find him before time runs out.
                </p>
            </div>

            <div className="flex items-center gap-4">
                <div className="rounded-lg bg-green-50 px-4 py-2">
                    <span className="text-sm font-semibold text-slate-500">
                        Time
                    </span>

                    <span className="ml-2 text-lg font-bold text-green-600">
                        {timeLeft}s
                    </span>
                </div>

                <button
                    onClick={start}
                    disabled={beginGame}
                    className="rounded-lg bg-green-600 px-5 py-2 font-bold text-white hover:bg-green-700 disabled:opacity-50"
                >
                    {beginGame ? "Game Started" : "Start Game"}
                </button>
            </div>
        </div>

        {/* Full Width Image */}
    
{gameNotificaction && (
    <div className="fixed left-1/2 top-24 z-40 -translate-x-1/2">
        <div className="rounded-lg bg-white px-6 py-3 text-center shadow-xl">
            {gameNotificaction}
        </div>
    </div>
)}



{/* Scrollable game area */}
<div className="w-full overflow-auto">
    <div
        className="relative w-[200vw] md:w-full"
        onClick={handleImageClick}
    >
        {/* Background image */}
        <img
            src={mtnRank}
            alt="Johannesburg MTN Rank"
            loading="eager"
            className="block h-auto w-full"
        />

        {/* Rethabile */}
        <img
            src={Rethabile}
            alt="Rethabile"
            className="absolute"
            style={{
                left: `${levelData[0].x_cordinates}%`,
                top: `${levelData[0].y_cordinates}%`,
                width: `${levelData[0].width}%`,
                filter: `
                    brightness(0.82)
                    contrast(1.12)
                    saturate(0.78)
                    sepia(0.12)
                `,
                opacity: 0.96,
            }}
        />
    </div>
</div>



{isLevelComlete && (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 text-white">
        <h1 className="text-5xl font-extrabold text-green-500">
            Level Complete!
        </h1>

        <p className="mt-4 text-lg text-gray-300">
            You found Rethabile!
        </p>

        <button
            onClick={restartGame}
            className="mt-8 rounded-lg bg-green-600 px-8 py-3 font-bold text-white transition hover:bg-green-700"
        >
            Next Level
        </button>
    </div>
)}


{levelLost && (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 text-white">

        <h1 className="text-5xl font-extrabold text-red-500">
            Game Over!
        </h1>

        <p className="mt-4 text-lg text-gray-300">
            Time's up! You couldn't find Rethabile.
        </p>

        <button
           
onClick={() => {
    loseAudio.current.pause();
    loseAudio.current.currentTime = 0;

    setTimeLeft(60);
    setLevelLost(false);
    setBeginGame(true);
}}
            className="mt-8 rounded-lg bg-red-600 px-8 py-3 font-bold text-white transition hover:bg-red-700"
        >
            Try Again
        </button>
    </div>
)}

    </div>
);
}

export default Game;