import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

// Interfaces for our Simulation
export interface Coordinate {
  x: number;
  y: number;
}

export interface Hub {
  id: string;
  name: string;
  coords: Coordinate;
  type: 'medical' | 'senior' | 'community' | 'transit' | 'shopping' | 'education';
  address: string;
}

export interface Driver {
  id: string;
  name: string;
  avatar: string;
  vehicleName: string;
  vehiclePlate: string;
  vehicleType: 'EV Van' | 'Accessible Van' | 'EV Sedan' | 'Mini Bus';
  status: 'offline' | 'online' | 'assigned' | 'en_route' | 'arrived' | 'trip_active';
  coords: Coordinate;
  rating: number;
  tripsCompleted: number;
  earnings: number;
  phone: string;
  progress: number; // 0 to 100 on current segment
  route: Coordinate[];
  routeIndex: number;
  activeTripId: string | null;
  accessibilitySuited: string[];
}

export interface Trip {
  id: string;
  riderName: string;
  riderAvatar: string;
  riderPhone: string;
  pickupName: string;
  destName: string;
  pickupCoords: Coordinate;
  destCoords: Coordinate;
  status: 'pending' | 'assigned' | 'en_route' | 'arrived' | 'active' | 'completed' | 'cancelled';
  driverId: string | null;
  time: string;
  date: string;
  accessibility: string[];
  notes: string;
  cost: number;
  orgName?: string; // Optional booking partner organization
}

export interface SystemLog {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  role: 'rider' | 'driver' | 'dispatcher' | 'admin' | 'partner';
}

export interface PlatformMetrics {
  ridersCount: number;
  driversCount: number;
  organizationsCount: number;
  tripsCount: number;
  activeRequests: number;
  communityCoverage: number; // percentage
  co2SavedLbs: number;
  avgWaitTimeMin: number;
}

interface SimulationContextType {
  hubs: Hub[];
  drivers: Driver[];
  trips: Trip[];
  logs: SystemLog[];
  metrics: PlatformMetrics;
  activeRole: 'Rider' | 'Driver' | 'Dispatcher' | 'Partner Organization' | 'Administrator' | 'Training Staff' | null;
  activePage: 'landing' | 'auth' | 'portal';
  portalTab: string;
  simulationSpeed: number; // 0 (paused), 1, 5, 10
  currentDriverId: string; // for driver view mockup
  setActiveRole: (role: 'Rider' | 'Driver' | 'Dispatcher' | 'Partner Organization' | 'Administrator' | 'Training Staff' | null) => void;
  setActivePage: (page: 'landing' | 'auth' | 'portal') => void;
  setPortalTab: (tab: string) => void;
  setSimulationSpeed: (speed: number) => void;
  setCurrentDriverId: (id: string) => void;
  bookTrip: (tripData: Omit<Trip, 'id' | 'status' | 'driverId' | 'cost' | 'riderAvatar'>) => string;
  assignDriver: (tripId: string, driverId: string) => void;
  cancelTrip: (tripId: string) => void;
  updateDriverStatus: (driverId: string, status: Driver['status']) => void;
  addLog: (message: string, type: SystemLog['type'], role: SystemLog['role']) => void;
  onboardDriver: (driverData: Partial<Driver>) => void;
  bulkBookTrips: (tripsArray: Omit<Trip, 'id' | 'status' | 'driverId' | 'cost' | 'riderAvatar'>[]) => void;
  completeTripFromDriver: (driverId: string) => void;
  advanceDriverSegment: (driverId: string) => void;
  triggerMockRequest: () => void;
}

const SimulationContext = createContext<SimulationContextType | undefined>(undefined);

// Stylized city hubs
const STATIC_HUBS: Hub[] = [
  { id: 'h1', name: 'Mercy Medical Center', coords: { x: 800, y: 300 }, type: 'medical', address: '1200 Healthcare Parkway' },
  { id: 'h2', name: 'Golden Oaks Senior Living', coords: { x: 200, y: 700 }, type: 'senior', address: '450 Retirement Lane' },
  { id: 'h3', name: 'Oakwood Community Center', coords: { x: 500, y: 500 }, type: 'community', address: '88 Civic Plaza Drive' },
  { id: 'h4', name: 'Valley Transit Terminal', coords: { x: 500, y: 200 }, type: 'transit', address: '100 Express Boulevard' },
  { id: 'h5', name: 'Westside Health Clinic', coords: { x: 150, y: 300 }, type: 'medical', address: '305 Care Street' },
  { id: 'h6', name: 'Metro Library & Learning Hub', coords: { x: 850, y: 750 }, type: 'education', address: '900 Knowledge Way' },
  { id: 'h7', name: 'Greenbrier Supermarket', coords: { x: 300, y: 450 }, type: 'shopping', address: '15 Grocery Lane' },
];

// Available streets grid for realistic snapping route paths
// Avenues: X = 200, 500, 800. Streets: Y = 200, 500, 700.
const snapToGrid = (start: Coordinate, end: Coordinate): Coordinate[] => {
  const route: Coordinate[] = [{ ...start }];
  const snapXs = [200, 500, 800];
  const snapYs = [200, 500, 700];

  // Find nearest intersection coordinate to start
  const sX = snapXs.reduce((prev, curr) => Math.abs(curr - start.x) < Math.abs(prev - start.x) ? curr : prev);
  const sY = snapYs.reduce((prev, curr) => Math.abs(curr - start.y) < Math.abs(prev - start.y) ? curr : prev);

  // Find nearest intersection coordinate to end
  const eX = snapXs.reduce((prev, curr) => Math.abs(curr - end.x) < Math.abs(prev - end.x) ? curr : prev);
  const eY = snapYs.reduce((prev, curr) => Math.abs(curr - end.y) < Math.abs(prev - end.y) ? curr : prev);

  // Pathing: move start to snap point -> move along intersections -> move to end
  if (start.x !== sX) route.push({ x: sX, y: start.y });
  if (start.y !== sY) route.push({ x: sX, y: sY });
  
  // Navigate intersections
  if (sX !== eX) route.push({ x: eX, y: sY });
  if (sY !== eY) route.push({ x: eX, y: eY });

  if (end.y !== eY) route.push({ x: eX, y: end.y });
  if (end.x !== eX || end.y !== eY) route.push({ ...end });

  // Clean duplicate consecutive nodes
  return route.filter((pt, idx, self) => 
    idx === 0 || pt.x !== self[idx-1].x || pt.y !== self[idx-1].y
  );
};

export const SimulationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeRole, setActiveRoleState] = useState<SimulationContextType['activeRole']>(null);
  const [activePage, setActivePage] = useState<SimulationContextType['activePage']>('landing');
  const [portalTab, setPortalTab] = useState<string>('dashboard');
  const [simulationSpeed, setSimulationSpeed] = useState<number>(1);
  const [currentDriverId, setCurrentDriverId] = useState<string>('d1');

  // Interactive metrics
  const [metrics, setMetrics] = useState<PlatformMetrics>({
    ridersCount: 5214,
    driversCount: 84,
    organizationsCount: 124,
    tripsCount: 25482,
    activeRequests: 0,
    communityCoverage: 94.6,
    co2SavedLbs: 48920,
    avgWaitTimeMin: 12.4
  });

  const [drivers, setDrivers] = useState<Driver[]>([
    {
      id: 'd1',
      name: 'Arthur Pendelton',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120&h=120',
      vehicleName: 'Accessible Transit Van #402',
      vehiclePlate: 'TX-C091',
      vehicleType: 'Accessible Van',
      status: 'online',
      coords: { x: 200, y: 200 },
      rating: 4.9,
      tripsCompleted: 1420,
      earnings: 450.50,
      phone: '+1 (555) 901-2091',
      progress: 0,
      route: [],
      routeIndex: 0,
      activeTripId: null,
      accessibilitySuited: ['Wheelchair ramp', 'Passenger assistance', 'Low-step entry']
    },
    {
      id: 'd2',
      name: 'Maria Santos',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120&h=120',
      vehicleName: 'Eco Shuttle #12',
      vehiclePlate: 'TX-E582',
      vehicleType: 'EV Van',
      status: 'online',
      coords: { x: 500, y: 700 },
      rating: 4.8,
      tripsCompleted: 890,
      earnings: 320.00,
      phone: '+1 (555) 901-5820',
      progress: 0,
      route: [],
      routeIndex: 0,
      activeTripId: null,
      accessibilitySuited: ['Passenger assistance', 'Low-step entry']
    },
    {
      id: 'd3',
      name: 'Marcus Vance',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120&h=120',
      vehicleName: 'GreenTransit Sedan #04',
      vehiclePlate: 'TX-S991',
      vehicleType: 'EV Sedan',
      status: 'online',
      coords: { x: 800, y: 500 },
      rating: 4.95,
      tripsCompleted: 2105,
      earnings: 580.40,
      phone: '+1 (555) 901-9914',
      progress: 0,
      route: [],
      routeIndex: 0,
      activeTripId: null,
      accessibilitySuited: ['Service Animal friendly']
    },
    {
      id: 'd4',
      name: 'Eleanor Vance',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=120&h=120',
      vehicleName: 'Community MiniBus #07',
      vehiclePlate: 'TX-M072',
      vehicleType: 'Mini Bus',
      status: 'offline',
      coords: { x: 500, y: 200 },
      rating: 4.7,
      tripsCompleted: 432,
      earnings: 0.00,
      phone: '+1 (555) 901-0722',
      progress: 0,
      route: [],
      routeIndex: 0,
      activeTripId: null,
      accessibilitySuited: ['Wheelchair ramp', 'Passenger assistance', 'Low-step entry']
    }
  ]);

  const [trips, setTrips] = useState<Trip[]>([
    {
      id: 't-pre1',
      riderName: 'Clara Henderson',
      riderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120&h=120',
      riderPhone: '+1 (555) 304-9214',
      pickupName: 'Golden Oaks Senior Living',
      destName: 'Mercy Medical Center',
      pickupCoords: { x: 200, y: 700 },
      destCoords: { x: 800, y: 300 },
      status: 'completed',
      driverId: 'd1',
      time: '08:30 AM',
      date: 'Today',
      accessibility: ['Wheelchair ramp', 'Passenger assistance'],
      notes: 'Dialysis appointment. Prefers front passenger seat if possible.',
      cost: 0 // Funded by senior services
    },
    {
      id: 't-pre2',
      riderName: 'Samuel Jackson',
      riderAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120&h=120',
      riderPhone: '+1 (555) 892-0032',
      pickupName: 'Oakwood Community Center',
      destName: 'Greenbrier Supermarket',
      pickupCoords: { x: 500, y: 500 },
      destCoords: { x: 300, y: 450 },
      status: 'completed',
      driverId: 'd2',
      time: '10:00 AM',
      date: 'Today',
      accessibility: ['Low-step entry'],
      notes: 'Weekly grocery group trip.',
      cost: 2.50
    }
  ]);

  const [logs, setLogs] = useState<SystemLog[]>([
    {
      id: 'log-1',
      timestamp: '09:00:00',
      message: 'Operations engine initialized.',
      type: 'info',
      role: 'admin'
    },
    {
      id: 'log-2',
      timestamp: '09:02:15',
      message: 'Driver Arthur Pendelton toggled status to ONLINE in Accessible Van #402',
      type: 'success',
      role: 'driver'
    },
    {
      id: 'log-3',
      timestamp: '09:04:30',
      message: 'Driver Maria Santos toggled status to ONLINE in Eco Shuttle #12',
      type: 'success',
      role: 'driver'
    }
  ]);

  const logsEndRef = useRef<SystemLog[]>(logs);
  logsEndRef.current = logs;

  const addLog = (message: string, type: SystemLog['type'], role: SystemLog['role']) => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLogs(prev => [
      {
        id: `log-${Date.now()}-${Math.random()}`,
        timestamp: timeStr,
        message,
        type,
        role
      },
      ...prev.slice(0, 49) // Keep last 50 logs
    ]);
  };

  const setActiveRole = (role: SimulationContextType['activeRole']) => {
    setActiveRoleState(role);
    if (role) {
      addLog(`Role switched to ${role} interface.`, 'info', 'admin');
    }
  };

  // 1. Rider Books a Trip
  const bookTrip = (tripData: Omit<Trip, 'id' | 'status' | 'driverId' | 'cost' | 'riderAvatar'>) => {
    const tripId = `t-${Date.now()}`;
    const newTrip: Trip = {
      ...tripData,
      id: tripId,
      status: 'pending',
      driverId: null,
      cost: tripData.accessibility.length > 0 ? 0.00 : 3.50, // Free accessible rides
      riderAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=120&h=120'
    };

    setTrips(prev => [newTrip, ...prev]);
    addLog(`New booking request (${tripId.toUpperCase()}) from ${newTrip.riderName} (Pickup: ${newTrip.pickupName} ➔ Destination: ${newTrip.destName})`, 'warning', 'rider');
    setMetrics(prev => ({
      ...prev,
      activeRequests: prev.activeRequests + 1
    }));
    return tripId;
  };

  // 2. Dispatcher Assigns Driver to Trip
  const assignDriver = (tripId: string, driverId: string) => {
    setTrips(prev => prev.map(t => {
      if (t.id === tripId) {
        return { ...t, status: 'assigned', driverId };
      }
      return t;
    }));

    setDrivers(prev => prev.map(d => {
      if (d.id === driverId) {
        const trip = trips.find(t => t.id === tripId);
        if (trip) {
          // Route starts at driver's current position, goes to pickup, then to dropoff
          const pathToPickup = snapToGrid(d.coords, trip.pickupCoords);
          const pathToDest = snapToGrid(trip.pickupCoords, trip.destCoords);
          // Combine routes, remove duplicates
          const fullRoute = [...pathToPickup, ...pathToDest.slice(1)];
          
          return {
            ...d,
            status: 'assigned',
            activeTripId: tripId,
            route: fullRoute,
            routeIndex: 0,
            progress: 0
          };
        }
      }
      return d;
    }));

    const trip = trips.find(t => t.id === tripId);
    const driver = drivers.find(d => d.id === driverId);
    if (trip && driver) {
      addLog(`Dispatcher assigned Driver ${driver.name} to Booking ${tripId.toUpperCase()} (${trip.riderName})`, 'info', 'dispatcher');
    }
  };

  // 3. Cancel Trip
  const cancelTrip = (tripId: string) => {
    let assignedDriverId: string | null = null;
    
    setTrips(prev => prev.map(t => {
      if (t.id === tripId) {
        assignedDriverId = t.driverId;
        return { ...t, status: 'cancelled' };
      }
      return t;
    }));

    if (assignedDriverId) {
      setDrivers(prev => prev.map(d => {
        if (d.id === assignedDriverId) {
          return {
            ...d,
            status: 'online',
            activeTripId: null,
            route: [],
            routeIndex: 0,
            progress: 0
          };
        }
        return d;
      }));
    }

    addLog(`Booking ${tripId.toUpperCase()} was cancelled.`, 'error', 'rider');
    setMetrics(prev => ({
      ...prev,
      activeRequests: Math.max(0, prev.activeRequests - 1)
    }));
  };

  const updateDriverStatus = (driverId: string, status: Driver['status']) => {
    setDrivers(prev => prev.map(d => d.id === driverId ? { ...d, status } : d));
    const driver = drivers.find(d => d.id === driverId);
    if (driver) {
      addLog(`Driver ${driver.name} is now ${status.toUpperCase().replace('_', ' ')}`, 'info', 'driver');
    }
  };

  const onboardDriver = (driverData: Partial<Driver>) => {
    const newDriver: Driver = {
      id: `d-${Date.now()}`,
      name: driverData.name || 'New Onboarded Driver',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120&h=120',
      vehicleName: driverData.vehicleName || 'Standard EV Sedan',
      vehiclePlate: driverData.vehiclePlate || 'TX-NEW',
      vehicleType: driverData.vehicleType || 'EV Sedan',
      status: 'online',
      coords: { x: 500, y: 500 },
      rating: 5.0,
      tripsCompleted: 0,
      earnings: 0.00,
      phone: driverData.phone || '+1 (555) 000-0000',
      progress: 0,
      route: [],
      routeIndex: 0,
      activeTripId: null,
      accessibilitySuited: driverData.accessibilitySuited || []
    };

    setDrivers(prev => [...prev, newDriver]);
    addLog(`Onboarding approved: Driver ${newDriver.name} has joined the community network.`, 'success', 'admin');
    setMetrics(prev => ({
      ...prev,
      driversCount: prev.driversCount + 1
    }));
  };

  const bulkBookTrips = (tripsArray: Omit<Trip, 'id' | 'status' | 'driverId' | 'cost' | 'riderAvatar'>[]) => {
    tripsArray.forEach(t => bookTrip(t));
    addLog(`Bulk scheduled: Partner Organization registered ${tripsArray.length} upcoming rides.`, 'success', 'partner');
  };

  const completeTripFromDriver = (driverId: string) => {
    setDrivers(prev => prev.map(d => {
      if (d.id === driverId && d.activeTripId) {
        const tripId = d.activeTripId;
        
        // Update Trip Status
        setTrips(currTrips => currTrips.map(t => {
          if (t.id === tripId) {
            return { ...t, status: 'completed' };
          }
          return t;
        }));

        const trip = trips.find(t => t.id === tripId);
        addLog(`Trip ${tripId.toUpperCase()} completed by Driver ${d.name}. Rider ${trip?.riderName || 'Passenger'} safely reached destination.`, 'success', 'driver');
        
        // Add stats
        setMetrics(curr => ({
          ...curr,
          tripsCount: curr.tripsCount + 1,
          activeRequests: Math.max(0, curr.activeRequests - 1),
          co2SavedLbs: curr.co2SavedLbs + 18.2 // Electric efficiency savings
        }));

        return {
          ...d,
          status: 'online',
          activeTripId: null,
          route: [],
          routeIndex: 0,
          progress: 0,
          tripsCompleted: d.tripsCompleted + 1,
          earnings: d.earnings + 18.75
        };
      }
      return d;
    }));
  };

  // Telemetry Route Progress Animator (Simulation Loop tick)
  const advanceDriverSegment = (driverId: string) => {
    setDrivers(prev => prev.map(d => {
      if (d.id === driverId && d.route.length > 0 && d.activeTripId) {
        let nextIndex = d.routeIndex;
        let nextProgress = d.progress + (15 * simulationSpeed); // adjust velocity by simulation speed
        let nextCoords = { ...d.coords };
        let nextStatus = d.status;

        const currentWaypoint = d.route[d.routeIndex];
        const nextWaypoint = d.route[d.routeIndex + 1];

        const activeTrip = trips.find(t => t.id === d.activeTripId);

        if (nextWaypoint) {
          // Linearly interpolate between current and next waypoint based on progress
          const ratio = Math.min(100, nextProgress) / 100;
          nextCoords.x = currentWaypoint.x + (nextWaypoint.x - currentWaypoint.x) * ratio;
          nextCoords.y = currentWaypoint.y + (nextWaypoint.y - currentWaypoint.y) * ratio;

          if (nextProgress >= 100) {
            nextProgress = 0;
            nextIndex += 1;
            nextCoords = nextWaypoint; // lock coordinate at waypoint
          }

          // Check if driver has reached the pickup coordinate or final destination
          if (activeTrip) {
            // Determine if the waypoint we are moving toward/at is pickup
            const distanceToPickup = Math.hypot(nextCoords.x - activeTrip.pickupCoords.x, nextCoords.y - activeTrip.pickupCoords.y);
            const distanceToDest = Math.hypot(nextCoords.x - activeTrip.destCoords.x, nextCoords.y - activeTrip.destCoords.y);

            if (distanceToPickup < 15 && activeTrip.status === 'assigned') {
              nextStatus = 'en_route';
            } else if (distanceToPickup < 5 && activeTrip.status === 'en_route') {
              nextStatus = 'arrived';
              // Automatically switch trip status to arrived
              setTrips(curr => curr.map(t => t.id === activeTrip.id ? { ...t, status: 'arrived' } : t));
              addLog(`Driver ${d.name} has ARRIVED at pickup: ${activeTrip.pickupName}`, 'info', 'driver');
            } else if (distanceToPickup < 5 && activeTrip.status === 'arrived' && nextProgress === 0) {
              // Simulating passenger getting in, trip becomes active
              nextStatus = 'trip_active';
              setTrips(curr => curr.map(t => t.id === activeTrip.id ? { ...t, status: 'active' } : t));
              addLog(`Trip ${activeTrip.id.toUpperCase()} is now ACTIVE. Transporting ${activeTrip.riderName} to ${activeTrip.destName}`, 'success', 'driver');
            } else if (distanceToDest < 5 && activeTrip.status === 'active') {
              // Reached final destination - let's mark it complete
              setTimeout(() => {
                completeTripFromDriver(d.id);
              }, 1000);
            }
          }
        } else {
          // Route completed
          nextStatus = 'online';
          nextProgress = 0;
          nextIndex = 0;
        }

        return {
          ...d,
          coords: nextCoords,
          progress: nextProgress,
          routeIndex: nextIndex,
          status: nextStatus
        };
      }
      return d;
    }));
  };

  // Periodic Telemetry Updates
  useEffect(() => {
    if (simulationSpeed === 0) return;

    const interval = setInterval(() => {
      drivers.forEach(d => {
        if (d.activeTripId && d.route.length > 0) {
          advanceDriverSegment(d.id);
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [drivers, simulationSpeed, trips]);

  // Periodic Auto-generation of random community ride requests (to make the dispatch screen alive!)
  const triggerMockRequest = () => {
    const mockRiders = [
      { name: 'Bernice Thompson', phone: '+1 (555) 712-4093', accessibility: ['Passenger assistance', 'Low-step entry'], notes: 'Uses walker. Medical follow-up.' },
      { name: 'Gerald Fletcher', phone: '+1 (555) 604-9812', accessibility: ['Wheelchair ramp'], notes: 'Power wheelchair user. Community center outing.' },
      { name: 'Alice Young', phone: '+1 (555) 234-8091', accessibility: [], notes: 'Weekly library study group. Accessible seating requested.' },
      { name: 'Diana Ross', phone: '+1 (555) 438-1294', accessibility: ['Service Animal friendly'], notes: 'Blind passenger. Travel with guide dog Leo.' }
    ];

    const randomRider = mockRiders[Math.floor(Math.random() * mockRiders.length)];
    
    // Choose different random pickup and destination from hubs
    let pickupIdx = Math.floor(Math.random() * STATIC_HUBS.length);
    let destIdx = Math.floor(Math.random() * STATIC_HUBS.length);
    while (destIdx === pickupIdx) {
      destIdx = Math.floor(Math.random() * STATIC_HUBS.length);
    }

    const pickup = STATIC_HUBS[pickupIdx];
    const dest = STATIC_HUBS[destIdx];

    bookTrip({
      riderName: randomRider.name,
      riderPhone: randomRider.phone,
      pickupName: pickup.name,
      destName: dest.name,
      pickupCoords: pickup.coords,
      destCoords: dest.coords,
      time: 'As soon as possible',
      date: 'Today',
      accessibility: randomRider.accessibility,
      notes: randomRider.notes
    });
  };

  // Background random ride generator
  useEffect(() => {
    const triggerInterval = setInterval(() => {
      const activeTripsCount = trips.filter(t => t.status === 'pending' || t.status === 'assigned' || t.status === 'active' || t.status === 'en_route').length;
      if (activeTripsCount < 3 && Math.random() > 0.4) {
        triggerMockRequest();
      }
    }, 15000); // Check and maybe add ride request every 15s

    return () => clearInterval(triggerInterval);
  }, [trips]);

  return (
    <SimulationContext.Provider value={{
      hubs: STATIC_HUBS,
      drivers,
      trips,
      logs,
      metrics,
      activeRole,
      activePage,
      portalTab,
      simulationSpeed,
      currentDriverId,
      setActiveRole,
      setActivePage,
      setPortalTab,
      setSimulationSpeed,
      setCurrentDriverId,
      bookTrip,
      assignDriver,
      cancelTrip,
      updateDriverStatus,
      addLog,
      onboardDriver,
      bulkBookTrips,
      completeTripFromDriver,
      advanceDriverSegment,
      triggerMockRequest
    }}>
      {children}
    </SimulationContext.Provider>
  );
};

export const useSimulation = () => {
  const context = useContext(SimulationContext);
  if (context === undefined) {
    throw new Error('useSimulation must be used within a SimulationProvider');
  }
  return context;
};
