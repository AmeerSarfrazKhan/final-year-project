from flask_socketio import emit, join_room, leave_room
from .extensions import socketio

def register_socket_events(socketio):
    @socketio.on('connect')
    def handle_connect():
        print('Client connected via WebSocket')

    @socketio.on('disconnect')
    def handle_disconnect():
        print('Client disconnected')

    @socketio.on('join')
    def on_join(data):
        user_id = data.get('userId')
        if user_id:
            room = str(user_id)
            join_room(room)
            print(f'User {user_id} joined room {room}')
