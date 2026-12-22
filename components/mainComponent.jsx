import { useState, useEffect } from "react";
import { RiseLoader } from "react-spinners";

import Game from "./gameComponent"; 


import thisOneOutput from "../picures/this-one-output.png";
import bgRemoved from "../picures/bg-removed.png";

function Main1() {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
 const [beginGame, setBeginGame] = useState(false);
    const [gameDataLoading, setGameDataLoading] = useState(false);
    const [backendResponse,setBackendResponse]=useState({
        error:"",
        success:"" 
    })
    const [startGame,setStartGame]=useState(false)
    const [isAdmin,setIsAdmin]=useState(false)
    const[gameToken,setGameToken]=useState(localStorage.getItem("GameToken")||"")
    const [gameData,setGameData]=useState(null)

    
  
    const[activeModal,setActiveModal]=useState(null)
      const [logger,setLogger]=useState({
            email:"",
            password:""
        })

        const[levelSettings,setLevelSettings]=useState({
            level:null,
            x_cordinates:null,
            y_cordinates:null,
            width:5
        })
    useEffect(() => {

    if (!backendResponse.error && !backendResponse.success) {
        return;
    }

    const timer = setTimeout(() => {
        setBackendResponse({
            error: "",
            success: ""
        });
    }, 3000);

    return () => {
        clearTimeout(timer);
    };

}, [backendResponse]);
    useEffect(() => {
        const getGameData = async () => {
            setGameDataLoading(true);

            try {
                const response = await fetch(`${backendUrl}`);
                const data = await response.json();

          

                if(data.success){
                    setBackendResponse({
                        error:"",
                        success:data.success
                    })
                    setGameData(data.data)
                    console.log(data)
                    return
                }
                if (data.error) {
    setBackendResponse({
        error: data.error,
        success: ""
    });
    return
}
                console.log(data);

            } catch (e) {
                console.log("failed to connect to beckaned...check",e);
                 setBackendResponse({
        error:"Fetching game data failed!",
        success: ""
    });
    return

            } finally {
                setGameDataLoading(false);
            }
        };

        getGameData();

    }, [backendUrl])
    function loghandleChange(event){

    setLogger({
        ...logger,
         [event.target.name]: event.target.value
    })
    }
    function gameChange(event){
        setLevelSettings({
            ...levelSettings,
             [event.target.name]: event.target.value
        })
    }
    async function handleLogin(e){
        e.preventDefault()
        if(!logger.email.trim() || !logger.password.trim()){
            setBackendResponse({
                error:"Cannot Verify empty credentials",
                success:""
            })
            return
        }
        try{
            const response=await fetch(`${backendUrl}/admin`,{
                method:"POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ ...logger })

            })
            const data = await response.json();
             if (!response.ok || data.error) {
           setBackendResponse({
            error:data.error||"Failed to log you in admin",
            success:""
           })
           console.log("failed to log you in admn becouse",data.error)
            return;
        }
     
        if (data.success) {
            setBackendResponse({
                success:data.success,
                error:""
            })
            localStorage.setItem("gameToken", data.token);
setGameToken(data.token);
            setIsAdmin(true)
            setActiveModal(null)
            return
        }
        console.log(data)

        }catch(e){
            console.log("failed to lgge you n admin becouse:",e)

             setBackendResponse({
            error:"Failed to connect to server",
            success:""
           })
            
        }
    }
async function storeGameData(e){
    e.preventDefault()
    if(!levelSettings.level || !levelSettings.x_cordinates || !levelSettings.y_cordinates){
        setBackendResponse({
                error:"Fill the form accordingly",
                success:""
            })
            console.log(levelSettings)
            return
    }
    try{
            const response=await fetch(`${backendUrl}/gameConfig`,{
                method:"POST",
                headers: {
                    "Authorization": `Bearer ${gameToken}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ ...levelSettings })

            })
            const data = await response.json();
             if (!response.ok || data.error) {
           setBackendResponse({
            error:data.error||"Failed to Save Game level",
            success:""
           })
           console.log("failed to save game level becouse",data.error)
            return;
        }
     
        if (data.success) {
            setBackendResponse({
                success:data.success,
                error:""
            })
           
            return
        }
        console.log(data)

        }catch(e){ 
           setBackendResponse({
            error:e||"Failed to Save Game level",
            success:""
           })
           console.log("failed to save game level becouse",e)
            return;
        }
}
    function gameStart(){
        setStartGame(true)
        setBeginGame(true)
    }

    const loadingStyle =
        <RiseLoader
            color="#16a34a"
            loading={true}
            size={8}
            aria-label="Loading Spinner"
        />;

        
let element

if (backendResponse.error) {
    element = (
        <h4 className="fixed top-0 left-0 z-[100] w-full border-b border-red-200 bg-red-50 px-6 py-4 text-center text-sm font-semibold text-red-700 shadow-lg">
            {backendResponse.error}
        </h4>
    )
}

if (backendResponse.success) {
    element = (
        <h4 className="fixed top-0 left-0 z-[100] w-full border-b border-emerald-200 bg-emerald-50 px-6 py-4 text-center text-sm font-semibold text-emerald-700 shadow-lg">
            {backendResponse.success}
        </h4>
    )
}

if(startGame){
    return <Game data={gameData} beginGame={beginGame} setBeginGame={setBeginGame} />
}

    return (
        <div className="min-h-screen bg-white text-slate-800">
            <header className="relative overflow-hidden border-b-4 border-yellow-400 bg-green-800 text-white">
    {element}

    {/* Top navigation */}
    <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <div className="text-lg font-black tracking-wide">
            🎮 WHERE'S RETHABILE?
        </div>

        <button
            disabled={gameDataLoading}
            onClick={() => {
                setActiveModal(isAdmin ? "addStage" : "admin");
            }}
            className="rounded-lg border-2 border-yellow-400 bg-yellow-400 px-4 py-2 text-sm font-bold text-green-950 transition hover:bg-yellow-300"
        >
            {isAdmin ? "+ Add Level" : "Admin"}
        </button>
    </nav>

    {/* Hero */}
    <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-14 pt-8 sm:px-8 lg:grid-cols-2 lg:py-16">

        <div className="text-center lg:text-left">
            <span className="inline-block rounded-full border border-green-300 bg-green-700 px-4 py-2 text-xs font-bold uppercase tracking-widest text-green-100">
                The Hidden Character Challenge
            </span>

            <h1 className="mt-6 text-5xl font-black leading-tight sm:text-6xl">
                WHERE'S
                <span className="block text-yellow-400">
                    RETHABILE?
                </span>
            </h1>

            <p className="mx-auto mt-5 max-w-lg text-base leading-7 text-green-100 sm:text-lg lg:mx-0">
                A busy street. Hundreds of details. One hidden character.
                Can you find Rethabile before the clock runs out?
            </p>

            <div className="mt-7 flex flex-wrap justify-center gap-3 lg:justify-start">
                <span className="rounded-lg bg-green-700 px-4 py-2 text-sm font-bold text-white">
                    ⏱ 60 SECONDS
                </span>

                <span className="rounded-lg bg-green-700 px-4 py-2 text-sm font-bold text-white">
                    🔎 FIND THE TARGET
                </span>
            </div>

            <button
                disabled={gameDataLoading || !gameData || gameData.length === 0}
                onClick={gameStart}
                className={`mt-9 w-full rounded-xl border-b-4 border-yellow-700 bg-yellow-400 px-10 py-4 text-lg font-black uppercase tracking-wide text-green-950 shadow-xl transition hover:-translate-y-1 hover:bg-yellow-300 active:translate-y-0 sm:w-auto ${
                    gameDataLoading || !gameData || gameData.length === 0
                        ? "cursor-not-allowed opacity-60"
                        : ""
                }`}
            >
                {gameDataLoading
                    ? loadingStyle
                    : gameData && gameData.length > 0
                        ? "▶ Start Playing"
                        : "Game Unavailable"}
            </button>

            <p className="mt-3 text-xs text-green-200">
                {gameDataLoading
                    ? "Preparing the game..."
                    : gameData && gameData.length > 0
                        ? `${gameData.length} levels available. Are you ready?`
                        : "Game levels are currently unavailable."}
            </p>
        </div>

        {/* Character preview */}
        <div className="rounded-3xl border-4 border-yellow-400 bg-green-700 p-4 shadow-2xl sm:p-6">
            <div className="mb-4 flex items-center justify-between">
                <h2 className="font-black uppercase tracking-wide text-yellow-300">
                    Know Your Target
                </h2>
                <span className="text-xl">🎯</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div className="flex min-h-52 items-center justify-center rounded-2xl bg-white p-3 sm:min-h-64">
                    <img
                        src={thisOneOutput}
                        alt="Rethabile reference"
                        loading="eager"
                        className="max-h-64 w-full object-contain"
                    />
                </div>

                <div className="flex min-h-52 items-center justify-center rounded-2xl bg-white p-3 sm:min-h-64">
                    <img
                        src={bgRemoved}
                        alt="Rethabile reference with background removed"
                        loading="eager"
                        className="max-h-64 w-full object-contain"
                    />
                </div>
            </div>

            <p className="mt-4 text-center text-sm font-semibold text-green-100">
                Study his appearance. You'll need a good eye!
            </p>
        </div>
    </div>
</header>


  
            <main className="w-full px-6 py-12 lg:px-10 xl:px-14">
                <section className="w-full">
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-slate-900">How to Play</h2>
                        <div className="mt-3 h-1 w-12 rounded-full bg-green-500"></div>

                    </div>

 <div className="rounded-2xl border border-green-100 bg-green-50/50 p-6 shadow-sm sm:p-8">
                        <p className="text-base leading-8 text-slate-600"> You are presented with a crowded illustration containing many different people, objects, and details. Your objective is to carefully examine the illustration and find{" "}
                            <span className="font-bold text-green-600">Rethabile</span>
                            , who is hidden somewhere within the scene. Once you believe
                            you have found him, click on the location where you think
                            he is. Your goal is to identify Rethabile as quickly and
                            accurately as possible. Take your time, observe the details
                            carefully, and avoid selecting random locations.
                        </p>

                    </div>

                </section>


          
                <section className="mt-12 w-full">

                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-slate-900">Know Your Target </h2>
                        <p className="mt-2 text-slate-500"> Study these images carefully before starting the game.</p>
                    </div>


                    <div className="grid w-full gap-8 md:grid-cols-2">
                        <div className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-green-400 hover:shadow-lg">
                            <div className="flex min-h-[400px] items-center justify-center p-8">
                                <img  className="max-h-[500px] w-full object-contain transition duration-300 group-hover:scale-[1.02]" src={thisOneOutput} alt="Rethabile reference" loading="eager" />

                            </div>

                        </div>


                        {/* Image 2 */}
                        <div className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-green-400 hover:shadow-lg">
                            <div className="flex min-h-[400px] items-center justify-center p-8">
                                <img className="max-h-[500px] w-full object-contain transition duration-300 group-hover:scale-[1.02]" src={bgRemoved}   alt="Rethabile reference with background removed" loading="eager"  />

                            </div>

                        </div>

                    </div>

                </section>


             
                <section className="mt-12 flex justify-center">
                       
<button
    disabled={gameDataLoading || !gameData || gameData.length === 0}
    onClick={gameStart}
    className={`flex min-h-12 min-w-44 items-center justify-center rounded-xl px-8 py-3 font-bold text-white shadow-lg transition duration-200
        ${
            gameDataLoading
                ? "cursor-wait bg-slate-500 shadow-slate-500/20"
                : gameData && gameData.length > 0
                    ? "bg-green-600 shadow-green-600/20 hover:-translate-y-0.5 hover:bg-green-700 hover:shadow-green-600/30"
                    : "cursor-not-allowed bg-red-500 shadow-red-500/20 opacity-70"
        }`}
>
    {gameDataLoading
        ? loadingStyle
        : gameData && gameData.length > 0
            ? "Start Game"
            : "Game Unavailable"}
</button>

                </section>


         
               

            </main>


            {/* Footer */}
            <footer className="mt-12 border-t border-green-100 bg-green-50 py-6 text-center">

                <p className="text-sm text-slate-500">
                    Where's Rethabile?{" "}
                    <span className="font-semibold text-green-600">
                        Find him if you can.
                    </span>
                </p>

            </footer>

        </div>
    );
}

export default Main1;