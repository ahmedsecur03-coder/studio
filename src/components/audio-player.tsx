"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface AudioPlayerProps {
  src: string;
  waveform: number[];
}

const formatTime = (time: number) => {
  if (isNaN(time)) return '00:00';
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

export function AudioPlayer({ src, waveform }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.75);
  const [isMuted, setIsMuted] = useState(false);

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;
    
    if (audio.paused) {
      audio.play().catch(error => console.error("Audio play was prevented.", error));
    } else {
      audio.pause();
    }
  };
  
  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const seekTime = (e.nativeEvent.offsetX / e.currentTarget.offsetWidth) * duration;
      audioRef.current.currentTime = seekTime;
    }
  };

  const handleVolumeChange = (newVolume: number[]) => {
    if (audioRef.current) {
      const v = newVolume[0];
      setVolume(v);
      audioRef.current.volume = v;
      if (v > 0 && isMuted) {
        setIsMuted(false);
        audioRef.current.muted = false;
      }
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
      if(!isMuted && volume === 0) {
        setVolume(0.5);
        audioRef.current.volume = 0.5;
      }
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const setAudioData = () => {
      setDuration(audio.duration);
      setCurrentTime(audio.currentTime);
    };

    const setAudioTime = () => setCurrentTime(audio.currentTime);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener('loadeddata', setAudioData);
    audio.addEventListener('timeupdate', setAudioTime);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handlePause); // Also treat 'ended' as a pause

    // Set initial state
    setIsPlaying(!audio.paused);
    setAudioData();

    // cleanup
    return () => {
      audio.removeEventListener('loadeddata', setAudioData);
      audio.removeEventListener('timeupdate', setAudioTime);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handlePause);
    };
  }, []);
  
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="flex w-full items-center gap-4 rounded-lg bg-card p-3 shadow-sm border">
      <audio ref={audioRef} src={src} preload="metadata" />
      <Button variant="ghost" size="icon" onClick={togglePlayPause} className="shrink-0">
        {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
      </Button>
      <div className="flex-grow flex items-center gap-3">
        <div
          className="relative h-12 w-full cursor-pointer"
          onClick={handleSeek}
        >
          {waveform.map((h, i) => (
            <span
              key={i}
              className="absolute bottom-0 w-[2px] transition-colors duration-75"
              style={{
                left: `${(i / waveform.length) * 100}%`,
                height: `${Math.max(4, h * 100)}%`,
                backgroundColor: (i / waveform.length) * 100 < progress ? 'hsl(var(--primary))' : 'hsl(var(--accent))',
              }}
            />
          ))}
        </div>
      </div>
       <div className="flex items-center gap-3 shrink-0">
          <span className="text-sm text-muted-foreground w-12 text-center font-mono">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" onClick={toggleMute}>
                {isMuted || volume === 0 ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-28 p-2">
              <Slider
                value={[isMuted ? 0 : volume]}
                onValueChange={handleVolumeChange}
                max={1}
                step={0.05}
              />
            </PopoverContent>
          </Popover>
        </div>
    </div>
  );
}
