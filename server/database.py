import chromadb
from chromadb.config import Settings

client = chromadb.PersistentClient(path="./chromadb_store")

def get_collection(name: str = "documents"):
    return client.get_or_create_collection(name=name)