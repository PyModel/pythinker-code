// Light entry for `pythinker exec-server`: never import the SDK root (`#/index`) here,
// or the executor would load the full engine registration at startup.
export { runExecServer } from '@pymodel/agent-core-v2/remote/server';
