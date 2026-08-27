import Placeholder from './Placeholder';

export const Notebook = () => (
  <Placeholder
    icon="📓"
    title="Notebook"
    blurb="A scratchpad for long-form drafting and prompt experiments, with versioned cells powered by your local model."
  />
);

export const RagSearch = () => (
  <Placeholder
    icon="🔎"
    title="RAG Search"
    blurb="Index your documents into a local vector store and chat with grounded, citation-backed answers."
  />
);
