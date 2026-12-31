import { useState, useMemo } from 'react';
import { Check, ExternalLink, Play, X } from 'lucide-react';
import { VIDEO_RESOURCES } from '../data/videoResourcesData';
import { VideoResource, VideoTrack } from '../types';

interface WatchLibraryViewProps {
  initialTrack?: 'All' | VideoTrack;
  watchedVideos: Record<string, boolean>;
  onToggleWatched: (id: string) => void;
  onOpenDeepDive: (id: string) => void;
}

const TRACKS: Array<'All' | VideoTrack> = [
  'All',
  'Basics Refresher',
  'JVM & GC',
  'Concurrency & Loom',
  'Spring Boot',
  'Kafka & Microservices',
  'System Design',
  'DSA Patterns',
];

export function WatchLibraryView({
  initialTrack = 'All',
  watchedVideos,
  onToggleWatched,
  onOpenDeepDive,
}: WatchLibraryViewProps) {
  const [track, setTrack] = useState<'All' | VideoTrack>(initialTrack);
  const [hideWatched, setHideWatched] = useState(false);
  const [playingVideo, setPlayingVideo] = useState<VideoResource | null>(null);

  const filtered = useMemo(() => {
    return VIDEO_RESOURCES.filter((v) => {
      if (track !== 'All' && v.track !== track) return false;
      if (hideWatched && watchedVideos[v.id]) return false;
      return true;
    });
  }, [track, hideWatched, watchedVideos]);

  const watchedCount = VIDEO_RESOURCES.filter((v) => watchedVideos[v.id]).length;

  return (
    <div className="space-y-7">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            Watch &amp; Visual Study Library
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            Learn visually first. Real conference talks, debugger walkthroughs, and curated playlists—play verified videos right here or open on YouTube.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-[#475569] shrink-0">
          <span className="tabular-nums">
            <strong className="text-[#0F172A] font-semibold">
              {watchedCount}/{VIDEO_RESOURCES.length}
            </strong>{' '}
            watched
          </span>
          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={hideWatched}
              onChange={(e) => setHideWatched(e.target.checked)}
              className="accent-[#1D4ED8] w-3.5 h-3.5"
            />
            <span>Hide watched</span>
          </label>
        </div>
      </div>

      {/* Track Tabs */}
      <div className="flex items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-lg overflow-x-auto w-fit max-w-full">
        {TRACKS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTrack(t)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              track === t
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Inline Video Player Panel */}
      {playingVideo && playingVideo.youtubeId && (
        <section className="bg-white border border-[#1D4ED8] rounded-xl overflow-hidden">
          <div className="px-5 py-3 bg-[#EFF6FF] border-b border-[#BFDBFE] flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs text-[#1E40AF] font-medium">
                Now Watching · {playingVideo.creator}
              </div>
              <h2 className="text-sm font-bold text-[#0F172A] truncate">
                {playingVideo.title}
              </h2>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={playingVideo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1D4ED8] bg-white border border-[#BFDBFE] rounded-md hover:bg-[#F8FAFC]"
              >
                Open on YouTube
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setPlayingVideo(null)}
                aria-label="Close video player"
                className="p-1.5 text-[#334155] hover:text-[#0F172A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="aspect-video w-full bg-[#0F172A]">
            <iframe
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${playingVideo.youtubeId}?rel=0`}
              title={playingVideo.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </section>
      )}

      {/* Video Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">
            Every video in this filter is marked watched.
          </p>
          <button
            type="button"
            onClick={() => setHideWatched(false)}
            className="mt-3 px-4 py-2 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] rounded-lg cursor-pointer"
          >
            Show All Videos
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((video) => {
            const watched = !!watchedVideos[video.id];
            return (
              <article
                key={video.id}
                className={`bg-white border rounded-xl p-6 flex flex-col justify-between gap-5 transition-colors ${
                  watched ? 'border-[#A7F3D0] bg-[#F8FAFC]/60' : 'border-[#E2E8F0]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-xs text-[#64748B]">
                      {video.track} · {video.format} · {video.level}
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleWatched(video.id)}
                      aria-label={`Mark ${video.title} as ${watched ? 'unwatched' : 'watched'}`}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer shrink-0 ${
                        watched
                          ? 'bg-[#047857] border-[#047857] text-white'
                          : 'bg-white border-[#CBD5E1] text-[#334155] hover:border-[#1D4ED8]'
                      }`}
                    >
                      <Check className="w-3 h-3 stroke-[2.5]" />
                      {watched ? 'Watched' : 'Mark Watched'}
                    </button>
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-[#0F172A] leading-snug">
                      {video.title}
                    </h2>
                    <p className="text-xs font-medium text-[#475569] mt-1">{video.creator}</p>
                  </div>

                  <p className="text-[13.5px] leading-relaxed text-[#334155]">
                    {video.whyWatch}
                  </p>

                  <ul className="space-y-1 text-xs text-[#475569] pt-1">
                    {video.keyTakeaways.map((kt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 w-1 h-1 rounded-full bg-[#1D4ED8] shrink-0"
                        />
                        <span>{kt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-[#E2E8F0]">
                  {video.youtubeId && (
                    <button
                      type="button"
                      onClick={() => {
                        setPlayingVideo(video);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Watch Here
                    </button>
                  )}

                  <a
                    href={video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      video.youtubeId
                        ? 'bg-white border-[#CBD5E1] text-[#0F172A] hover:bg-[#F8FAFC]'
                        : 'bg-[#1D4ED8] border-[#1D4ED8] text-white hover:bg-[#1E40AF]'
                    }`}
                  >
                    {video.youtubeId
                      ? 'Open on YouTube'
                      : video.format === 'Visual Guide'
                      ? 'Open Visual Guide'
                      : 'Browse on YouTube'}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  {video.linkedDeepDiveId && (
                    <button
                      type="button"
                      onClick={() => onOpenDeepDive(video.linkedDeepDiveId!)}
                      className="ml-auto text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer whitespace-nowrap"
                    >
                      Practice Quiz
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
