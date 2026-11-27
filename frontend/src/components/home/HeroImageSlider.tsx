import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, ShieldCheck, MapPin } from 'lucide-react';

interface SlideItem {
  id: number;
  image: string;
  tag: string;
  title: string;
  gujaratiTitle: string;
  subtitle: string;
  badge: string;
}

const SLIDES: SlideItem[] = [
  {
    id: 1,
    image: '/images/slider/slide1_road_sweeper.jpg',
    tag: 'PRE-DAWN ROAD CLEANING • 04:00 - 07:00 AM',
    title: 'Mechanical Street Sweeper & Jet Washing Operations',
    gujaratiTitle: 'યાંત્રિક રસ્તા સફાઈ અને હાઈ-પ્રેશર વોશિંગ (વહેલી સવારે)',
    subtitle: 'High-speed vacuum sweepers operating strictly before morning commute to ensure clean arterial roads with zero traffic disturbance.',
    badge: 'Pre-Traffic Clearance Window',
  },
  {
    id: 2,
    image: '/images/slider/slide2.jpg',
    tag: 'DEDICATED MUNICIPAL DRIVER CORPS',
    title: 'Frontline Municipal Fleet Drivers & Sanitary Vehicles',
    gujaratiTitle: 'મહાનગરપાલિકા ફ્લીટ ડ્રાઇવરો અને સ્વચ્છતા વાહનો',
    subtitle: 'Daily morning & evening shifts with digital GPS tracking and verified attendance.',
    badge: '100% Ward Attendance',
  },
  {
    id: 3,
    image: '/images/slider/slide3_water_tanker.jpg',
    tag: 'POTABLE MUNICIPAL WATER SUPPLY',
    title: 'Clean Drinking Water Distribution & Dedicated Tanker Dispatch',
    gujaratiTitle: 'પીવાના શુદ્ધ પાણીનું વિતરણ અને સમર્પિત ટેન્કર સેવા',
    subtitle: 'Daily scheduled water replenishment across all 7 Anand City wards, community booths, and residential supply points.',
    badge: 'Safe Potable Water Supply',
  },
  {
    id: 4,
    image: '/images/slider/slide4.jpg',
    tag: 'SWACHH ANAND FLEET MISSION',
    title: 'Door-to-Door Municipal Waste Collection Fleet',
    gujaratiTitle: 'ડોર-ટુ-ડોર મ્યુનિસિપલ કચરો સંગ્રહ વાહનો',
    subtitle: 'Standardized 3-vehicle fleet serving all 7 Anand City municipal wards.',
    badge: '7 Wards Enclosed Coverage',
  },
];

export const HeroImageSlider: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startAutoPlay = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % SLIDES.length);
    }, 4000);
  }, []);

  // Continuous auto-slide timer that runs without mouse pause
  useEffect(() => {
    startAutoPlay();
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [startAutoPlay]);

  const goToPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
    startAutoPlay(); // Reset timer on manual action
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % SLIDES.length);
    startAutoPlay(); // Reset timer on manual action
  };

  const goToSlide = (idx: number) => {
    setCurrentIndex(idx);
    startAutoPlay(); // Reset timer on manual action
  };

  return (
    <div className="relative w-full bg-[#0a192f] overflow-hidden select-none border-b-4 border-[#e87722] mt-1 sm:mt-1.5">
      {/* Slider Viewport Container with Continuous Horizontal Sliding Track */}
      <div className="relative h-[280px] sm:h-[380px] md:h-[450px] lg:h-[490px] w-full overflow-hidden">
        {/* Horizontal Sliding Track: Translates horizontally every 4 seconds */}
        <div
          className="flex h-full w-full transition-transform duration-700 ease-in-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {SLIDES.map((slide, idx) => {
            const isActive = idx === currentIndex;
            return (
              <div
                key={slide.id}
                className="w-full h-full flex-shrink-0 relative overflow-hidden"
              >
                {/* Background Slide Image */}
                <img
                  src={slide.image}
                  alt={slide.title}
                  className={`w-full h-full object-cover object-center transition-transform duration-4000 ease-out ${
                    isActive ? 'scale-105' : 'scale-100'
                  }`}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                />

                {/* Multi-Stop Gradient Overlay for Government Portal Readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a192f] via-[#0a192f]/60 to-transparent sm:bg-gradient-to-r sm:from-[#0a192f]/90 sm:via-[#0a192f]/50 sm:to-black/30 pointer-events-none" />

                {/* Slide Caption Box */}
                <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-8 flex flex-col justify-end sm:justify-center pb-8 sm:pb-0 z-20 pointer-events-none">
                  <div className="max-w-2xl text-white space-y-2.5 sm:space-y-3 bg-[#0a192f]/70 sm:bg-transparent p-4 sm:p-0 rounded-lg sm:rounded-none backdrop-blur-xs sm:backdrop-blur-none border border-white/10 sm:border-0 shadow-lg sm:shadow-none pointer-events-auto">
                    {/* Tag & Badge */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#e87722] text-white text-[10px] font-black uppercase tracking-wider shadow-xs">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {slide.tag}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0e6b5e] text-white text-[10px] font-bold font-mono tracking-wide">
                        <MapPin className="w-3 h-3" />
                        {slide.badge}
                      </span>
                    </div>

                    {/* Primary Heading */}
                    <h2 className="text-xl sm:text-3xl md:text-4xl font-black text-white tracking-tight leading-tight drop-shadow-md">
                      {slide.title}
                    </h2>

                    {/* Gujarati Subtitle */}
                    <p className="text-xs sm:text-sm font-semibold text-amber-300 tracking-wide font-gujarati">
                      {slide.gujaratiTitle}
                    </p>

                    {/* English Description */}
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed drop-shadow-xs max-w-xl hidden sm:block">
                      {slide.subtitle}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Manual Left / Right Navigation Controls */}
      <button
        type="button"
        onClick={goToPrev}
        aria-label="Previous image"
        className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-30 p-2 sm:p-3 rounded-full bg-[#0a192f]/75 hover:bg-[#122c4f] text-white border border-white/20 transition-all hover:scale-105 active:scale-95 shadow-md cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
      </button>

      <button
        type="button"
        onClick={goToNext}
        aria-label="Next image"
        className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-30 p-2 sm:p-3 rounded-full bg-[#0a192f]/75 hover:bg-[#122c4f] text-white border border-white/20 transition-all hover:scale-105 active:scale-95 shadow-md cursor-pointer"
      >
        <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
      </button>

      {/* Slide Indicators */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
        {SLIDES.map((slide, index) => {
          const isCurrent = index === currentIndex;
          return (
            <button
              key={slide.id}
              onClick={() => goToSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
              className={`h-2 transition-all rounded-full cursor-pointer ${
                isCurrent
                  ? 'w-8 bg-[#e87722] shadow-sm'
                  : 'w-2.5 bg-white/50 hover:bg-white/80'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};
