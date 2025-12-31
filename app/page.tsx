"use client";

import { useState, useEffect } from "react";

// Heart component for animated background
function Heart({
  left,
  duration,
  opacity,
  size,
}: Readonly<{
  left: number;
  duration: number;
  opacity: number;
  size: number;
}>) {
  return (
    <div
      className="absolute text-pink-300 pointer-events-none"
      style={{
        left: `${left}%`,
        animation: `fall ${duration}s linear infinite`,
        opacity: opacity,
        fontSize: `${size}px`,
      }}
    >
      ❤️
    </div>
  );
}

// Star component for animated background
function Star({
  left,
  duration,
  opacity,
  size,
}: Readonly<{
  left: number;
  duration: number;
  opacity: number;
  size: number;
}>) {
  return (
    <div
      className="absolute text-yellow-300 pointer-events-none"
      style={{
        left: `${left}%`,
        animation: `fall ${duration}s linear infinite`,
        opacity: opacity,
        fontSize: `${size}px`,
      }}
    >
      ⭐
    </div>
  );
}

export default function Home() {
  const [hearts] = useState(() =>
    Array.from({ length: 25 }, () => ({
      left: Math.random() * 100,
      duration: 4 + Math.random() * 5,
      opacity: 0.4 + Math.random() * 0.6,
      size: 6 + Math.random() * 10,
    }))
  );
  const [stars] = useState(() =>
    Array.from({ length: 20 }, () => ({
      left: Math.random() * 100,
      duration: 3 + Math.random() * 4,
      opacity: 0.3 + Math.random() * 0.7,
      size: 4 + Math.random() * 8,
    }))
  );
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Initialize audio and attempt autoplay
  useEffect(() => {
    const audio = document.getElementById(
      "background-music"
    ) as HTMLAudioElement;
    if (audio) {
      audio.loop = true;
      audio.volume = 0.5; // Set volume to 50%

      // Track playing state
      const handlePlay = () => setIsPlaying(true);
      const handlePause = () => setIsPlaying(false);

      audio.addEventListener("play", handlePlay);
      audio.addEventListener("pause", handlePause);

      // Strategy: Try muted first (browsers allow this), then unmute
      const attemptAutoplay = async () => {
        try {
          // Start muted to bypass autoplay restrictions
          audio.muted = true;
          await audio.play();
          setIsPlaying(true);
          // Unmute after a short delay
          setTimeout(() => {
            audio.muted = false;
            setIsMuted(false);
          }, 200);
        } catch (error) {
          // If muted autoplay fails, try on first user interaction
          const handleFirstClick = async () => {
            try {
              audio.muted = false;
              await audio.play();
              setIsPlaying(true);
            } catch (e) {
              console.log("User interaction play failed");
            }
            document.removeEventListener("click", handleFirstClick);
            document.removeEventListener("touchstart", handleFirstClick);
          };
          document.addEventListener("click", handleFirstClick, { once: true });
          document.addEventListener("touchstart", handleFirstClick, {
            once: true,
          });
        }
      };

      // Try when audio is ready
      const handleCanPlay = () => {
        attemptAutoplay();
      };

      audio.addEventListener("canplaythrough", handleCanPlay);
      audio.addEventListener("loadeddata", handleCanPlay);

      // Also try immediately after a short delay
      setTimeout(() => {
        attemptAutoplay();
      }, 500);

      return () => {
        audio.removeEventListener("play", handlePlay);
        audio.removeEventListener("pause", handlePause);
        audio.removeEventListener("canplaythrough", handleCanPlay);
        audio.removeEventListener("loadeddata", handleCanPlay);
      };
    }
  }, []);

  // Handle mute/unmute
  useEffect(() => {
    const audio = document.getElementById(
      "background-music"
    ) as HTMLAudioElement;
    if (audio) {
      audio.muted = isMuted;
    }
  }, [isMuted]);

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-rose-950 via-pink-950 to-red-950 overflow-hidden">
      {/* Background Music */}
      <audio id="background-music" preload="auto" loop autoPlay>
        <source src="/her.mp3" type="audio/mpeg" />
        Your browser does not support the audio element.
      </audio>

      {/* Play/Pause and Mute/Unmute Buttons */}
      <div className="fixed bottom-6 right-6 z-50 flex gap-3">
        {/* Play Button - Shows when not playing */}
        {!isPlaying && (
          <button
            onClick={async () => {
              const audio = document.getElementById(
                "background-music"
              ) as HTMLAudioElement;
              if (audio) {
                try {
                  await audio.play();
                  setIsPlaying(true);
                } catch (error) {
                  console.error("Error playing audio:", error);
                }
              }
            }}
            className="bg-pink-500/80 hover:bg-pink-600 backdrop-blur-lg text-white rounded-full p-4 shadow-2xl transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-pink-400"
            aria-label="Play music"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </button>
        )}

        {/* Pause and Mute Buttons - Show when playing */}
        {isPlaying && (
          <>
            <button
              onClick={() => {
                const audio = document.getElementById(
                  "background-music"
                ) as HTMLAudioElement;
                if (audio) {
                  audio.pause();
                  setIsPlaying(false);
                }
              }}
              className="bg-pink-500/80 hover:bg-pink-600 backdrop-blur-lg text-white rounded-full p-4 shadow-2xl transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-pink-400"
              aria-label="Pause music"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </button>
            <button
              onClick={() => {
                const audio = document.getElementById(
                  "background-music"
                ) as HTMLAudioElement;
                if (audio) {
                  audio.muted = !isMuted;
                  setIsMuted(!isMuted);
                }
              }}
              className="bg-pink-500/80 hover:bg-pink-600 backdrop-blur-lg text-white rounded-full p-4 shadow-2xl transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-pink-400"
              aria-label={isMuted ? "Unmute music" : "Mute music"}
            >
              {isMuted ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"
                  />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                  />
                </svg>
              )}
            </button>
          </>
        )}
      </div>

      {/* Animated hearts and stars */}
      <div className="fixed inset-0 pointer-events-none z-10">
        {hearts.map((heart, i) => (
          <Heart
            key={`heart-${i}`}
            left={heart.left}
            duration={heart.duration}
            opacity={heart.opacity}
            size={heart.size}
          />
        ))}
        {stars.map((star, i) => (
          <Star
            key={`star-${i}`}
            left={star.left}
            duration={star.duration}
            opacity={star.opacity}
            size={star.size}
          />
        ))}
      </div>

      {/* Main content */}
      <main className="relative z-20">
        {/* Hero Section */}
        <section className="min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 pt-20 pb-10">
          <div className="flex flex-col justify-center items-center text-center max-w-4xl mx-auto">
            <div className="animate-bounce mb-6 lg:mb-8">
              <span className="text-7xl sm:text-8xl lg:text-9xl">🎆</span>
            </div>
            <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold text-white leading-tight mb-6">
              <span className="block animate-fade-in">Happy</span>
              <span className="block mt-2 bg-gradient-to-r from-pink-400 via-red-400 to-rose-400 bg-clip-text text-transparent animate-fade-in-delay">
                New Year
              </span>
              <span className="block mt-2 text-4xl sm:text-5xl md:text-6xl animate-fade-in-delay-2">
                My Anna 💖
              </span>
            </h1>
            <p className="text-xl sm:text-2xl text-white/80 mt-8 animate-fade-in-delay-2">
              A new year, but my love for you remains eternal
            </p>
          </div>

          {/* Scroll indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
            <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
              <div className="w-1 h-3 bg-white/50 rounded-full mt-2 animate-pulse"></div>
            </div>
          </div>
        </section>

        {/* Main Message Section - Letter Style */}
        <section className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="max-w-4xl mx-auto space-y-8 sm:space-y-12">
            {/* Envelope/Letter Design */}
            <div className="relative">
              <div className="absolute -top-8 -left-8 text-6xl sm:text-8xl opacity-30 animate-pulse">
                💌
              </div>
              <div className="bg-gradient-to-br from-pink-500/20 via-rose-500/20 to-red-500/20 backdrop-blur-lg rounded-3xl p-8 sm:p-12 lg:p-16 border-2 border-pink-300/40 shadow-2xl transform -rotate-1 hover:rotate-0 transition-transform duration-500 relative z-10">
                {/* Letter Header */}
                <div className="flex items-center gap-4 mb-8 pb-6 border-b border-pink-300/30">
                  <div className="text-5xl sm:text-6xl">💕</div>
                  <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white">
                    A Letter For You, Anna
                  </h2>
                </div>
                
                {/* Main Message */}
                <div className="text-base sm:text-lg md:text-xl text-white/95 leading-relaxed space-y-6 text-left">
                  <p className="block font-semibold text-pink-200 text-xl sm:text-2xl">
                    I love you Anna
                  </p>
                  
                  <p className="block">
                    I always will do
                  </p>
                  
                  <p className="block text-pink-200">
                    Even when you don&apos;t love me back
                  </p>
                  
                  <p className="block">
                    All I ask is a word from you
                  </p>
                  
                  <p className="block text-pink-200">
                    Just a bit reassurance...
                  </p>
                  
                  <p className="block">
                    Is all I want
                  </p>
                  
                  <p className="block text-pink-200 font-medium">
                    A world without you is not what I want
                  </p>
                  
                  <p className="block">
                    And even if you don&apos;t talk to me. I will wait, and wait till I go gray and pass away.
                  </p>
                  
                  <p className="block text-pink-200 font-semibold text-xl sm:text-2xl">
                    But never in this world, in this life time and the ones to come I will stop loving you
                  </p>
                  
                  <p className="block text-center text-2xl sm:text-3xl font-bold text-red-300 mt-8">
                    It&apos;s either you or no one,
                  </p>
                  
                  <p className="block text-center text-xl sm:text-2xl font-semibold text-pink-200 mt-4">
                    So
                  </p>
                  
                  <p className="block">
                    All I ask is your time
                  </p>
                  
                  <p className="block text-pink-200">
                    If someone is stopping you to talk to me
                  </p>
                  
                  <p className="block">
                    If you love someone else
                  </p>
                  
                  <p className="block text-pink-200">
                    I don&apos;t mind
                  </p>
                  
                  <p className="block">
                    I will still love you from afar
                  </p>
                  
                  <p className="block text-pink-200 font-medium">
                    But just say what is going on
                  </p>
                  
                  <p className="block">
                    Not knowing it
                  </p>
                  
                  <p className="block text-pink-200">
                    Is super hard
                  </p>
                  
                  <p className="block text-center text-xl sm:text-2xl font-bold text-red-300 mt-8">
                    So please
                  </p>
                  
                  <p className="block text-center text-2xl sm:text-3xl font-bold text-pink-200 mt-4">
                    Say and stay
                  </p>
                  
                  <div className="mt-10 pt-6 border-t border-pink-300/30 text-center">
                    <p className="text-2xl sm:text-3xl md:text-4xl font-bold text-red-300">
                      Happy New Year my Anna. 🦓💕💖🎆
                    </p>
                    <p className="text-white/60 text-sm sm:text-base mt-4">
                      With all my love,
                    </p>
                    <p className="text-pink-200 text-lg sm:text-xl font-semibold mt-2">
                      Sanjay
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Additional Message Section */}
        <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <div className="bg-gradient-to-br from-pink-500/20 via-rose-500/20 to-red-500/20 backdrop-blur-lg rounded-3xl p-10 sm:p-12 lg:p-16 border border-pink-300/30 shadow-2xl">
              <div className="text-center space-y-6">
                <div className="text-5xl sm:text-6xl mb-6">💫</div>
                <div className="text-white/95 text-lg sm:text-xl md:text-2xl leading-relaxed font-medium space-y-4 italic">
                  <p className="block">I will never go away from you</p>
                  <p className="block text-pink-200">
                    And I will wait everyday for your words
                  </p>
                  <p className="block">
                    Even if I don&apos;t get them sometimes
                  </p>
                  <p className="block text-pink-200 mt-6">
                    My love for you is eternal, Anna
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-8 sm:py-12 text-center text-white/70">
          <p className="text-sm sm:text-base">By Sanjay for you Anna</p>
        </footer>
      </main>
    </div>
  );
}
