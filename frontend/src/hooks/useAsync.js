import { useEffect, useState } from "react";

export function useAsync(fn, deps = []) {
    const [state, setState] = useState({data: null, error: null, loading: true});
    const [reloadCount, setReloadCount] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        setState(s => ({...s, loading: true, error: null}))

        fn().then(data => {
            if(!controller.signal.aborted) setState({data, error:null, loading: false});
        }).catch(error => {
            if(!controller.signal.aborted) setState({data:null, error, loading: false});
        })
        return () => {controller.abort() }
    }, [...deps, reloadCount]) // eslint-disable-line react-hooks/exhaustive-deps

    return {...state, reload: () => setReloadCount(n => n+1), setData: (data)=>setState(s => ({...s, data})) }
}