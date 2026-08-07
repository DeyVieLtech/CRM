import asyncio
import json
import logging

logger = logging.getLogger(__name__)

# List to keep track of active connection queues
active_connections: list[asyncio.Queue] = []

async def broadcast_event(event_type: str, data: dict):
    """
    Broadcasts an event payload to all connected clients.
    """
    event_payload = {
        "event": event_type,
        "data": data
    }
    serialized = json.dumps(event_payload)
    
    # Send to all connected queues
    connections_to_remove = []
    for queue in list(active_connections):
        try:
            queue.put_nowait(serialized)
        except Exception as e:
            logger.error(f"Failed to push event to queue: {e}")
            connections_to_remove.append(queue)
            
    # Clean up stale connections
    for conn in connections_to_remove:
        if conn in active_connections:
            active_connections.remove(conn)
            
    if connections_to_remove:
        logger.info(f"Cleaned up {len(connections_to_remove)} stale connections during broadcast.")
