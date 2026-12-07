import { useEffect, useState } from 'react';

/**
 * True once `active` has stayed true for `ms`. Used to explain a long wait:
 * the school's server sleeps when nobody has used it for a while, and the
 * first visit after that takes a few seconds while it starts.
 */
export default function useSlowLoad(active, ms = 4000) {
    const [slow, setSlow] = useState(false);
    useEffect(() => {
        if (!active) {
            setSlow(false);
            return undefined;
        }
        const t = setTimeout(() => setSlow(true), ms);
        return () => clearTimeout(t);
    }, [active, ms]);
    return slow;
}
