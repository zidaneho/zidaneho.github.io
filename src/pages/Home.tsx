import { useEffect } from "react";
import Profile from "../components/Profile";
import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import Portfolio from "./Portfolio";
import About from "./About";
import Blog from "./Blog";

function Home() {
  // When arriving from another page via a link like /#about, scroll to that section.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <div className="w-screen min-h-screen flex flex-col items-center gap-8">
      <NavBar></NavBar>
      <div
        id="home"
        className="scroll-mt-20 w-full min-h-[calc(100vh-5rem)] flex items-center justify-center"
      >
        <Profile></Profile>
      </div>
      <About></About>
      <Blog></Blog>
      <Portfolio></Portfolio>
      <Footer></Footer>
    </div>
  );
}
export default Home;
