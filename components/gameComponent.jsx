import mtnRank from "../picures/Park Central Taxi Rank Market Vista.png";
import Rethabile from "../picures/this-one-output.png"
import backgroundSound from "../sound/background-music.mp3"
import winSound from "../sound/win-song.mp3"

import { useState, useEffect,useRef } from "react";

function Game({data,beginGame, setBeginGame}) {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const backgroundAudio = useRef(new Audio(backgroundSound));
    backgroundAudio.current.volume=0.5
    const winAudio = useRef(new Audio(winSound));


   
    const [timeLeft, setTimeLeft] = useState(60);
    const [isLevelComlete,setIsLevelComplete]=useState(false)
    const [level,setLevel]=useState(4)
    const [notification,setNotification]=useState({
        error:"",
        success:"" 
    })

   const levelData = data.filter(d => Number(d.level) === level)
    
 useEffect(() => {

    if (!notification.error && notification.success) {
        return;
    }

    const timer = setTimeout(() => {
        setNotification({
            error: "",
            success: ""
        });
        setIsLevelComplete(false)
    }, 2000);

    return () => {
        clearTimeout(timer);
    };

}, [notification]);
    useEffect(() => {
        if (!beginGame) {
            return;
        }

        if (timeLeft <= 0) {
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft(timeLeft - 1);
        }, 1000);

        return () => {
            clearInterval(timer);
        };

    }, [timeLeft, beginGame]);



useEffect(() => {
    const audio = backgroundAudio.current;

    if (beginGame && !isLevelComlete) {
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
}, [beginGame, isLevelComlete]);


function playBackgroundMusic() {
    backgroundAudio.current.loop = true;
    backgroundAudio.current.currentTime = 0;
    backgroundAudio.current.play().catch(error => {
        console.log("Background audio could not play:", error);
    });
}


function restartGame() {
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
            return
        }

    }catch(e){
        console.log(e)
    }

    console.log("X coordinate:", xPercentage);
    console.log("Y coordinate:", yPercentage);
}
let gameNotificaction
if (notification.error) {
    gameNotificaction = (
        <h3 className="text-xl font-bold text-red-600">
            {notification.error}
        </h3>
    );
}

if (notification.success) {
    gameNotificaction = (
        <h2 className="text-xl font-bold text-green-600">
            {notification.success}
        </h2>
    );
}


   return (
    
    <div className="min-h-screen w-screen bg-black">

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
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
        <div className="rounded-xl bg-white px-10 py-6 text-center shadow-2xl">
            {gameNotificaction}
        </div>
    </div>
)}
<div className={isLevelComlete?"relative w-screen bg-black" :"relative w-screen"}  onClick={handleImageClick}>
  <img
    src={mtnRank}
    
    alt="Johannesburg MTN Rank"
    loading="eager"
    className="block w-screen"
  />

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


{isLevelComlete && (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black text-white">
        <h1 className="text-4xl font-extrabold text-green-500">
            Level Complete!
        </h1>

        <p className="mt-4 text-lg text-gray-300">
            Rethabile has another chance. Are you ready?
        </p>

        <button
            onClick={restartGame}
            className="mt-8 rounded-lg bg-green-600 px-8 py-3 font-bold text-white transition hover:bg-green-700"
        >
            Next Chance
        </button>
    </div>
)}


    </div>
);
}

export default Game;