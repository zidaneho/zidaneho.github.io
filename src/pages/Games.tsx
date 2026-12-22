import { useState } from "react";
import NavBar from "../components/NavBar";

type Game = {
  year: number;
  title: string;
  image: string;
};

// Cover images live in public/game-images/. Missing ones fall back to the title.
const games: Game[] = [
  { year: 2011, title: "Geometry Dash", image: "/game-images/geometry-dash.jpg" },
  { year: 2012, title: "Minecraft", image: "/game-images/minecraft.jpg" },
  { year: 2013, title: "New Super Mario Bros Wii", image: "/game-images/nsmb-wii.png" },
  { year: 2014, title: "Elsword", image: "/game-images/elsword.jpg" },
  { year: 2015, title: "Undertale", image: "/game-images/undertale.jpg" },
  { year: 2016, title: "Overwatch", image: "/game-images/overwatch.jpg" },
  { year: 2017, title: "League of Legends", image: "/game-images/league-of-legends.jpg" },
  { year: 2018, title: "Fortnite", image: "/game-images/fortnite.jpg" },
  { year: 2019, title: "Warframe", image: "/game-images/warframe.jpg" },
  { year: 2020, title: "World of Warcraft", image: "/game-images/world-of-warcraft.png" },
  { year: 2021, title: "Genshin Impact", image: "/game-images/genshin-impact.jpg" },
  { year: 2022, title: "Hollow Knight", image: "/game-images/hollow-knight.jpg" },
  { year: 2023, title: "P5 Royal", image: "/game-images/p5-royal.jpg" },
  { year: 2024, title: "Monster Hunter World", image: "/game-images/monster-hunter-world.jpg" },
  { year: 2025, title: "Roblox (Type Soul)", image: "/game-images/type-soul.jpg" },
  { year: 2026, title: "Slay the Spire 2", image: "/game-images/slay-the-spire-2.jpg" },
];

function GameCard({ game }: { game: Game }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-hollow2 bg-hollow2/20 transition-transform duration-250 hover:-translate-y-1">
      <div className="aspect-[2/3] w-full bg-hollow2/40">
        {imageFailed ? (
          // Shown until the image file exists.
          <div className="flex h-full items-center justify-center p-4 text-center text-hollow3">
            {game.title}
          </div>
        ) : (
          <img
            src={game.image}
            alt={game.title}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover object-center"
          />
        )}
      </div>
      <div className="p-3 text-center">
        <p className="text-2xl font-bold">{game.year}</p>
      </div>
    </div>
  );
}

function Games() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center">
      <NavBar></NavBar>
      <div className="w-full max-w-7xl px-6 pt-12 sm:px-12 lg:px-24">
        <h1 className="text-center text-4xl font-bold">My Games of the Year</h1>
        <hr className="my-8 h-px w-full border-0 bg-hollow2" />
      </div>
      <div className="grid w-full max-w-7xl grid-cols-2 gap-6 px-6 pb-12 sm:grid-cols-3 sm:px-12 lg:grid-cols-4 lg:px-24">
        {games.map((game) => (
          <GameCard key={game.year} game={game} />
        ))}
      </div>
    </div>
  );
}

export default Games;
