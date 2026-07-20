import config
from azure.cosmos import CosmosClient, PartitionKey
from azure.cosmos.exceptions import CosmosHttpResponseError


class DatabaseManager:

    def __init__(self):
        try:
            self.client = CosmosClient(
                config.AZURE_COSMOS_ENDPOINT, credential=config.AZURE_COSMOS_KEY
            )
            self.db = self.client.create_database_if_not_exists(
                id=config.AZURE_COSMOS_DB_NAME
            )
        except CosmosHttpResponseError as e:
            raise RuntimeError(
                f"Could not connect to Azure Cosmos DB. Check AZURE_COSMOS_ENDPOINT and AZURE_COSMOS_KEY in your .env file. Original error: {e}"
            ) from e
        self.users = self.db.create_container_if_not_exists(
            id="users", partition_key=PartitionKey(path="/email")
        )
        self.profiles = self.db.create_container_if_not_exists(
            id="profiles", partition_key=PartitionKey(path="/userId")
        )
        self.resumes = self.db.create_container_if_not_exists(
            id="resumes", partition_key=PartitionKey(path="/userId")
        )
        self.jobs = self.db.create_container_if_not_exists(
            id="jobs", partition_key=PartitionKey(path="/id")
        )
        self.tailored_resumes = self.db.create_container_if_not_exists(
            id="tailored_resumes", partition_key=PartitionKey(path="/userId")
        )
        self.saved_jobs = self.db.create_container_if_not_exists(
            id="saved_jobs", partition_key=PartitionKey(path="/userId")
        )
        self.viewed_jobs = self.db.create_container_if_not_exists(
            id="viewed_jobs", partition_key=PartitionKey(path="/userId")
        )
        self.ats_reports = self.db.create_container_if_not_exists(
            id="ats_reports", partition_key=PartitionKey(path="/userId")
        )
        self.skill_gap_reports = self.db.create_container_if_not_exists(
            id="skill_gap_reports", partition_key=PartitionKey(path="/userId")
        )
        self.cover_letters = self.db.create_container_if_not_exists(
            id="cover_letters", partition_key=PartitionKey(path="/userId")
        )
        self.interview_question_sets = self.db.create_container_if_not_exists(
            id="interview_question_sets", partition_key=PartitionKey(path="/userId")
        )
        self.interview_sessions = self.db.create_container_if_not_exists(
            id="interview_sessions", partition_key=PartitionKey(path="/userId")
        )
        self.interview_reports = self.db.create_container_if_not_exists(
            id="interview_reports", partition_key=PartitionKey(path="/userId")
        )


db_manager = DatabaseManager()
