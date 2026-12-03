import { Server as SocketIOServer, Socket } from "socket.io";
import { Server as HttpServer } from "http";
import jwt from "jsonwebtoken";
import { config } from "../config";

export class RealtimeService {
  private static instance: RealtimeService;
  private io: SocketIOServer | null = null;
  private localListeners: Map<string, Function[]> = new Map();

  public static getInstance(): RealtimeService {
    if (!RealtimeService.instance) {
      RealtimeService.instance = new RealtimeService();
    }
    return RealtimeService.instance;
  }

  public init(httpServer: HttpServer): SocketIOServer {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: "*",
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        credentials: true,
      },
      pingTimeout: 30000,
      pingInterval: 10000,
    });

    this.io.use((socket: Socket, next) => {
      try {
        const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace("Bearer ", "");
        if (token) {
          try {
            const decoded: any = jwt.verify(token, config.jwtSecret);
            socket.data.user = decoded;
          } catch (e) {
            // Allow unauthenticated guests for tracking public orders if token invalid
            socket.data.user = null;
          }
        }
        next();
      } catch (err) {
        next();
      }
    });

    this.io.on("connection", (socket: Socket) => {
      const user = socket.data.user;
      console.log(`🔌 Socket connected: ${socket.id} (User: ${user ? `${user.role} #${user.id}` : "guest"})`);

      // Auto-join personal room if authenticated
      if (user?.id) {
        socket.join(`user_${user.id}`);
        if (user.role === "restaurant") {
          socket.join(`restaurant_${user.restaurant_id || user.id}`);
        } else if (user.role === "delivery") {
          socket.join(`delivery_${user.id}`);
        } else if (user.role === "admin") {
          socket.join("admin");
        }
      }

      // Explicit room subscription
      socket.on("join:order", (orderId: string | number) => {
        const room = `order_${orderId}`;
        socket.join(room);
        console.log(`📡 Socket ${socket.id} joined room: ${room}`);
      });

      socket.on("leave:order", (orderId: string | number) => {
        socket.leave(`order_${orderId}`);
      });

      socket.on("join:restaurant", (restaurantId: string | number) => {
        const room = `restaurant_${restaurantId}`;
        socket.join(room);
        console.log(`🍳 Socket ${socket.id} joined restaurant room: ${room}`);
      });

      socket.on("join:delivery", (driverId: string | number) => {
        const room = `delivery_${driverId}`;
        socket.join(room);
        console.log(`🛵 Socket ${socket.id} joined delivery room: ${room}`);
      });

      socket.on("join:admin", () => {
        socket.join("admin");
        console.log(`👑 Socket ${socket.id} joined admin room`);
      });

      // Live delivery GPS broadcast
      socket.on("delivery:location_ping", (data: { orderId: number; driverId: number; lat: number; lng: number }) => {
        if (data?.orderId) {
          socket.to(`order_${data.orderId}`).emit("delivery:location_updated", data);
          socket.to("admin").emit("admin:delivery_updated", data);
        }
      });

      socket.on("disconnect", (reason) => {
        console.log(`❌ Socket disconnected: ${socket.id} (${reason})`);
      });
    });

    return this.io;
  }

  public getIO(): SocketIOServer | null {
    return this.io;
  }

  // Domain dispatchers
  public emitToOrder(orderId: number | string, event: string, payload: any) {
    if (this.io) {
      this.io.to(`order_${orderId}`).emit(event, payload);
    }
    this.emitLocal(event, payload);
  }

  public emitToRestaurant(restaurantId: number | string, event: string, payload: any) {
    if (this.io) {
      this.io.to(`restaurant_${restaurantId}`).emit(event, payload);
      this.io.to("admin").emit(`admin:${event}`, payload);
    }
    this.emitLocal(event, payload);
  }

  public emitToDelivery(driverId: number | string, event: string, payload: any) {
    if (this.io) {
      this.io.to(`delivery_${driverId}`).emit(event, payload);
      this.io.to("admin").emit("admin:delivery_updated", { driverId, event, payload });
    }
    this.emitLocal(event, payload);
  }

  public emitToAdmin(event: string, payload: any) {
    if (this.io) {
      this.io.to("admin").emit(event, payload);
    }
    this.emitLocal(event, payload);
  }

  public broadcast(event: string, payload: any) {
    if (this.io) {
      this.io.emit(event, payload);
    }
    this.emitLocal(event, payload);
  }

  // Backward compatibility with legacy SocketsManager
  public emit(event: string, payload: any) {
    this.broadcast(event, payload);
  }

  public on(event: string, handler: Function) {
    const list = this.localListeners.get(event) || [];
    list.push(handler);
    this.localListeners.set(event, list);
  }

  private emitLocal(event: string, payload: any) {
    const handlers = this.localListeners.get(event) || [];
    handlers.forEach((fn) => {
      try {
        fn(payload);
      } catch (e) {
        console.error(`Error in local socket handler for ${event}:`, e);
      }
    });
  }
}

export const realtimeService = RealtimeService.getInstance();
export const sockets = realtimeService;
export const SocketsManager = RealtimeService;
