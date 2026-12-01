import { STORY_CHAPTERS } from './three/sceneChoreography';
import './StoryHud.css';

/**
 * Compact editorial Story HUD showing the current 3D narrative chapter
 * and allowing one-click smooth scroll navigation across all 6 scenes.
 */
export default function StoryHud({ activeSceneIdx, onJumpToChapter }) {
  const active = STORY_CHAPTERS[activeSceneIdx] || STORY_CHAPTERS[0];

  return (
    <nav className="story-hud" aria-label="Story chapter navigation">
      <div className="story-hud-active">
        <span className="story-hud-badge">{active.id} / 06</span>
        <div className="story-hud-meta">
          <span className="story-hud-code">{active.code}</span>
          <span className="story-hud-caption">{active.caption}</span>
        </div>
      </div>

      <div className="story-hud-dots" role="tablist" aria-label="Jump to story chapter">
        {STORY_CHAPTERS.map((chapter, idx) => {
          const isCurrent = idx === activeSceneIdx;
          return (
            <button
              key={chapter.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              aria-label={`${chapter.id} ${chapter.code}: ${chapter.caption}`}
              title={`${chapter.id} // ${chapter.code}`}
              className={`story-hud-dot ${isCurrent ? 'is-active' : ''}`}
              onClick={() => onJumpToChapter(chapter.selector)}
            >
              <span className="story-hud-dot-num">{chapter.id}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
