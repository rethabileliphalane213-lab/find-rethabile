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
            <header className="border-b border-green-100 bg-white">
                {element}
                <div className="px-6 py-14 text-center lg:px-12">
                    <p className="mb-3 text-sm font-bold uppercase tracking-[0.3em] text-green-600"> Hidden Character Game </p>
                    <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl"> Where's{" "}
                        <span className="text-green-600"> Rethabile?</span>
                    </h1>
                    <button className="flex min-h-12 min-w-44 items-center justify-center rounded-xl bg-yellow-600 px-8 py-3 font-bold text-white shadow-lg" disabled={gameDataLoading} onClick={() => {setActiveModal(isAdmin ? "addStage" : "admin"); }}>  {isAdmin ? "Add new Level" : "Become Admin"}</button>

{activeModal === "admin" && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
{element}
        <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

            
            <button
                onClick={() => setActiveModal(null)}
                className="absolute right-4 top-4"
            >
                ✕
            </button>

            <form
                                onSubmit={handleLogin}
                                className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-9"
                            >
            
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900">
                                        Admin Credentials
                                    </h2>
            
                                    <p className="mt-1 text-sm text-slate-500">
                                        Enter Admin credentials below.
                                    </p>
                                </div>
            
                                {/* Notifications */}
                                {element && element}
            
                                {/* Email */}
                                <div>
                                    <label
                                        htmlFor="email"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Email address
                                    </label>
            
                                    <input
                                        type="email"
                                        name="email"
                                        id="email"
                                        onChange={loghandleChange}
                                        required
                                        placeholder="you@example.com"
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-500/10"
                                    />
                                </div>
            
                                {/* Password */}
                                <div>
                                    <label
                                        htmlFor="password"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Password
                                    </label>
            
                                    <input
                                        type="password"
                                        name="password"
                                        id="password"
                                        onChange={loghandleChange}
                                        required
                                        placeholder="Enter your password"
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-500/10"
                                    />
                                </div>
            
                               
            
                                {/* Submit */}
                                <button
                                    type="submit"
                                    className="w-full rounded-xl bg-cyan-700 px-6 py-3.5 font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-cyan-800 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-cyan-500/20"
                                >
                                   Become Admin
                                </button>
            
                              
                            </form>

        </div>

    </div>
)}


{activeModal === "addStage" && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
{element}
        <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

            <button
                onClick={() => setActiveModal(null)}
                className="absolute right-4 top-4"
            >
                ✕
            </button>

            <form
                                onSubmit={storeGameData}
                                className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-9"
                            >
            
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900">
                                        Game Level Details 
                                    </h2>
            
                                    <p className="mt-1 text-sm text-slate-500">
                                        Enter Game Details below.
                                    </p>
                                </div>
            
                                {/* Notifications */}
                                {element && element}
            
                                {/* Email */}
                                <div>
                                    <label
                                        htmlFor="level"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Level
                                    </label>
            
                                    <input
                                        type="number"
                                        name="level"
                                        id="level"
                                        onChange={gameChange}
                                        required
                                        placeholder="3"
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-500/10"
                                    />
                                </div>
            
                                
                                <div>
                                    <label
                                        htmlFor="X_cordintates"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        X Position
                                    </label>
            
                                    <input
                                        type="number"
                                        name="x_cordinates"
                                        
                                        onChange={gameChange}
                                        required
                                        placeholder="345"
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-500/10"
                                    />
                                </div>
                                 <div>
                                    <label
                                        htmlFor="y_cordinates"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Y Position
                                    </label>
            
                                    <input
                                        type="number"
                                        name="y_cordinates"
                                        
                                        onChange={gameChange}
                                        required
                                        placeholder="Enter your password"
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-500/10"
                                    />
                                </div>

                                 <div>
                                    <label
                                        htmlFor="width"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Rethabile's width
                                    </label>
            
                                    <input
                                        type="number"
                                        name="width"
                                        
                                        onChange={gameChange}
                                        required
                                        placeholder="what is Rethabile's width"
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-500/10"
                                    />
                                </div>
            
                               
            
                                {/* Submit */}
                                <button
                                    type="submit"
                                    className="w-full rounded-xl bg-cyan-700 px-6 py-3.5 font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-cyan-800 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-cyan-500/20"
                                >
                                   Save Settings
                                </button>
            
                              
                            </form>

        </div>

    </div>
)}
                    <p className="mx-auto mt-5 max-w-3xl text-base leading-7 text-slate-500 sm:text-lg"> Search the crowd. Study the details. Find Rethabile.</p>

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