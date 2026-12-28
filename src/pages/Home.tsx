import React from 'react';
import Hero from '../sections/Hero';
import About from '../sections/About';
import Experience from '../sections/Experience';
import Portfolio from '../sections/Portfolio';
import Contact from '../sections/Contact';
import ScrollCascade from '../components/ScrollCascade';

const Home: React.FC = () => {
  return (
    <div className="relative space-y-12">
      <ScrollCascade />
      <div className="relative z-10 space-y-12">
        <Hero />
        <About />
        <Experience />
        <Portfolio />
        <Contact />
      </div>
    </div>
  );
};

export default Home;
