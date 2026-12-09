
from agent.rag import build_vector_store

if __name__ == "__main__":
    count = build_vector_store()

    print(f"\nRAG index created successfully!")
    print(f"Clinical notes indexed: {count}")
