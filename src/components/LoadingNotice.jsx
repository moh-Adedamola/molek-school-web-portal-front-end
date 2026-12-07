import useSlowLoad from '../hooks/useSlowLoad';

/** Announces loading to screen readers, and explains a long wait to everyone. */
export default function LoadingNotice({ what }) {
    const slow = useSlowLoad(true);
    return (
        <p role="status" aria-live="polite" className={slow ? 'mb-8 text-center text-[17px] text-[#2D2D2D]' : 'sr-only'}>
            {slow ? `Still loading ${what}. After a quiet spell the site takes a few seconds to start.` : `Loading ${what}…`}
        </p>
    );
}
