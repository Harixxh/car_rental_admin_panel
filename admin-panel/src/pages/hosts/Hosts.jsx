import { useState, useEffect, useMemo, useCallback } from 'react';
import DataTable from '../../components/tables/DataTable';
import ConfirmDialog from '../../components/modals/ConfirmDialog';
import Modal from '../../components/modals/Modal';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import FilterDropdown from '../../components/common/FilterDropdown';
import SearchInput from '../../components/common/SearchInput';
import ErrorState from '../../components/common/ErrorState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';
import userService from '../../services/userService';
import carService from '../../services/carService';
import bookingService from '../../services/bookingService';
import { useDebounce } from '../../hooks/useDebounce';
import { formatDate, formatVisualId, formatINR } from '../../utils/formatters';
import {
  Users as UsersIcon, UserCheck, UserX,
  Eye, Edit2, Ban, Check, Trash2, Calendar, Mail,
  Car, TrendingUp
} from 'lucide-react';

const statusOptions = [
  { value: '', label: 'All Status' },
  { value: 'active', label: 'Active' },
  { value: 'blocked', label: 'Blocked' },
  { value: 'pending', label: 'Pending' },
];

const dateOptions = [
  { value: '', label: 'All Time' },
  { value: '7days', label: 'Last 7 Days' },
  { value: '30days', label: 'Last 30 Days' },
];

const Hosts = () => {
  const [hosts, setHosts] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeModalTab, setActiveModalTab] = useState('vehicles'); // 'vehicles' | 'rentals' | 'bookings'

  // Dialog and Modal states
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedHost, setSelectedHost] = useState(null);
  const [actionType, setActionType] = useState('');
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Edit Form State
  const [editFormData, setEditFormData] = useState({
    name: '',
    phone: '',
    city: '',
    status: 'active'
  });

  // Filter States
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 300);
  const [dateFilter, setDateFilter] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const fetchHosts = async (signal) => {
    try {
      const options = signal ? { signal } : {};
      const [usersResponse, bookingsResponse, carsResponse] = await Promise.all([
        userService.getAllUsers(options),
        bookingService.getAllBookings(options),
        carService.getAllCars(options)
      ]);
      const allUsers = usersResponse.data || usersResponse || [];
      // Filter only users who are hosts (listedCars > 0 or accountType === 'host')
      const hostList = allUsers.filter(u => u.accountType === 'host');
      setHosts(hostList);
      setBookings(bookingsResponse.data || bookingsResponse || []);
      setCars(carsResponse.data || carsResponse || []);
      setError('');
    } catch (err) {
      setError('Failed to load hosts');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchHosts(controller.signal);
    return () => controller.abort();
  }, []);

  const handleAction = useCallback(async (reason) => {
    if (!selectedHost) return;
    const targetId = selectedHost.id;
    setShowConfirmDialog(false);

    try {
      if (actionType === 'block') {
        await userService.blockUser(targetId, reason);
        showToast('Host account suspended successfully');
      } else if (actionType === 'delete') {
        await userService.deleteUser(targetId);
        showToast('Host account deleted successfully');
      } else if (actionType === 'activate') {
        await userService.unblockUser(targetId);
        showToast('Host account activated successfully');
      }
      fetchHosts();
    } catch (err) {
      showToast(err.message || 'Operation failed');
    }
    setSelectedHost(null);
  }, [selectedHost, actionType]);

  const handleOpenEditModal = useCallback((host) => {
    setSelectedHost(host);
    setEditFormData({
      name: host.name || '',
      phone: host.phone || '',
      city: host.city || '',
      status: host.status || 'active',
      reason: ''
    });
    setShowEditModal(true);
  }, []);

  const handleEditSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (!selectedHost || !editFormData.name) return;

    try {
      const dataToSubmit = { ...editFormData };
      if (dataToSubmit.status !== 'blocked') {
        delete dataToSubmit.reason;
      }
      await userService.updateUser(selectedHost.id, dataToSubmit);
      showToast('Host details updated successfully');
      fetchHosts();
    } catch (err) {
      showToast(err.message || 'Failed to update host');
    }
    setShowEditModal(false);
    setSelectedHost(null);
  }, [selectedHost, editFormData]);

  const clearAllFilters = useCallback(() => {
    setSearchTerm('');
    setStatusFilter('');
    setDateFilter('');
  }, []);

  const filteredHosts = useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    return hosts.filter(host => {
      const matchesStatus = !statusFilter || host.status === statusFilter;
      if (!matchesStatus) return false;
      if (q) {
        const name = (host.name || '').toLowerCase();
        const phone = (host.phone || '');
        const city = (host.city || '').toLowerCase();
        if (!name.includes(q) && !phone.includes(q) && !city.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [hosts, statusFilter, debouncedSearch]);

  const stats = useMemo(() => {
    let total = hosts.length;
    let active = 0;
    let blocked = 0;
    let totalCars = 0;

    for (let i = 0; i < total; i++) {
      const st = hosts[i].status;
      if (st === 'active') active++;
      else if (st === 'blocked') blocked++;
      totalCars += (hosts[i].listedCars || 0);
    }

    return { total, active, blocked, totalCars };
  }, [hosts]);

  const columns = useMemo(() => [
    {
      header: 'Account',
      render: (host) => (
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-full bg-violet-50 text-violet-700 flex items-center justify-center font-bold text-sm shrink-0 ring-1 ring-violet-200">
            {host.name?.charAt(0) || 'H'}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">{host.name}</p>
            <p className="text-xs text-slate-500 font-mono">ID: {formatVisualId(host, 'car-owner')} {host.city ? `· ${host.city}` : ''}</p>
          </div>
        </div>
      )
    },
    { header: 'Phone', accessor: 'phone' },
    { header: 'Registered On', render: (u) => formatDate(u.created_at || u.registrationDate) },
    {
      header: 'Listed Cars',
      render: (host) => (
        <span className="font-semibold text-slate-900">
          {host.listedCars || 0}
        </span>
      )
    },
    {
      header: 'Status',
      render: (host) => <StatusBadge status={host.status} />
    },
    {
      header: 'Actions',
      render: (host) => (
        <div className="flex items-center space-x-1.5">
          <Button variant="ghost" size="sm" onClick={() => { setSelectedHost(host); setActiveModalTab('vehicles'); setShowDetailModal(true); }} title="View Host">
            <Eye className="h-4 w-4 text-slate-600" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleOpenEditModal(host)} title="Edit Host">
            <Edit2 className="h-4 w-4 text-blue-600" />
          </Button>
          {host.status === 'blocked' ? (
            <Button variant="ghost" size="sm" onClick={() => { setSelectedHost(host); setActionType('activate'); setShowConfirmDialog(true); }} title="Activate Host">
              <Check className="h-4 w-4 text-emerald-600" />
            </Button>
          ) : (
            <Button variant="ghost" size="sm" onClick={() => { setSelectedHost(host); setActionType('block'); setShowConfirmDialog(true); }} title="Suspend Host">
              <Ban className="h-4 w-4 text-amber-600" />
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={() => { setSelectedHost(host); setActionType('delete'); setShowConfirmDialog(true); }} title="Delete Host">
            <Trash2 className="h-4 w-4 text-rose-600" />
          </Button>
        </div>
      )
    }
  ], []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-slate-200 rounded-xl w-48 mb-4 animate-pulse"></div>
        <LoadingSkeleton type="statgrid" />
        <LoadingSkeleton type="table" />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => { setLoading(true); fetchHosts(); }} />;
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center space-x-2.5 z-50 border border-slate-800 animate-slide-in">
          <Check className="h-4 w-4 text-blue-500" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-slate-900">Hosts / Car Owners</h1>
          <p className="text-sm text-slate-500 mt-1">Manage and verify hosts who list vehicles on the platform.</p>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Hosts" value={stats.total} icon={UsersIcon} accentColor="violet" />
        <StatCard title="Active Accounts" value={stats.active} icon={UserCheck} accentColor="emerald" />
        <StatCard title="Suspended" value={stats.blocked} icon={UserX} accentColor="rose" />
        <StatCard title="Total Listings" value={stats.totalCars} icon={Calendar} accentColor="blue" />
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1 max-w-md">
          <SearchInput value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search by host name, phone, city..." />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <FilterDropdown value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} options={statusOptions} label="Status" />
          <FilterDropdown value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} options={dateOptions} label="Registration Window" />
          {(statusFilter || searchTerm || dateFilter) && (
            <Button variant="ghost" size="sm" onClick={clearAllFilters} className="text-slate-500 hover:text-slate-800 font-semibold text-xs py-2">
              Clear Filters
            </Button>
          )}
        </div>
      </div>

      {/* Hosts Data Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        {filteredHosts.length === 0 ? (
          <EmptyState title="No Hosts Found" message="Try adjusting your search criteria or register a vehicle list to create a host." onAction={clearAllFilters} actionText="Clear Filters" />
        ) : (
          <DataTable data={filteredHosts} columns={columns} />
        )}
      </div>

      {/* Host Details Modal */}
      <Modal isOpen={showDetailModal} onClose={() => { setShowDetailModal(false); setSelectedHost(null); }} title="Host Account Details" size="3xl">
        {selectedHost && (
          <div className="space-y-6">
            <div className="flex items-center space-x-4 pb-4 border-b border-slate-100">
              <div className="h-14 w-14 rounded-2xl bg-violet-50 text-violet-700 flex items-center justify-center font-bold text-lg ring-1 ring-violet-200">
                {selectedHost.name?.charAt(0) || 'H'}
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">{selectedHost.name}</h3>
                <p className="text-sm text-slate-500 font-mono">ID: {formatVisualId(selectedHost, 'car-owner')}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-xs text-slate-500 block">Phone</span>
                <span className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5"><Mail className="h-3.5 w-3.5" /> {selectedHost.phone}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-xs text-slate-500 block">City</span>
                <span className="font-semibold text-slate-800 mt-0.5">{selectedHost.city || 'India'}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-xs text-slate-500 block">Registered On</span>
                <span className="font-semibold text-slate-800 mt-0.5">{formatDate(selectedHost.created_at)}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-xs text-slate-500 block">Listed Vehicles</span>
                <span className="font-semibold text-slate-800 mt-0.5">{selectedHost.listedCars || 0} Cars</span>
              </div>
            </div>

            {/* Activity and Details Area */}
            {(() => {
              const userBookings = bookings.filter(b => b.renter_id === selectedHost.id);
              const hostedCars = cars.filter(c => c.owner_id === selectedHost.id);
              const rcvdBookings = bookings.filter(b => b.vehicle_id ? cars.some(car => car.id === b.vehicle_id && car.owner_id === selectedHost.id) : b.vehicle?.owner_id === selectedHost.id);

              return (
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  {/* Tab Navigation */}
                  <div className="flex border-b border-slate-100 text-sm font-medium gap-6">
                    <button
                      onClick={() => setActiveModalTab('vehicles')}
                      type="button"
                      className={`pb-2.5 border-b-2 transition-all ${activeModalTab === 'vehicles'
                        ? 'border-blue-600 text-blue-600 font-semibold'
                        : 'border-transparent text-slate-500 hover:text-slate-900'
                        }`}
                    >
                      Hosted Vehicles ({hostedCars.length})
                    </button>
                    <button
                      onClick={() => setActiveModalTab('rentals')}
                      type="button"
                      className={`pb-2.5 border-b-2 transition-all ${activeModalTab === 'rentals'
                        ? 'border-blue-600 text-blue-600 font-semibold'
                        : 'border-transparent text-slate-500 hover:text-slate-900'
                        }`}
                    >
                      Rentals Received ({rcvdBookings.length})
                    </button>
                    <button
                      onClick={() => setActiveModalTab('bookings')}
                      type="button"
                      className={`pb-2.5 border-b-2 transition-all ${activeModalTab === 'bookings'
                        ? 'border-blue-600 text-blue-600 font-semibold'
                        : 'border-transparent text-slate-500 hover:text-slate-900'
                        }`}
                    >
                      Trips Taken ({userBookings.length})
                    </button>
                  </div>

                  {/* Tab Content */}
                  <div>
                    {activeModalTab === 'bookings' && (
                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1.5 mb-1">
                          <Calendar className="h-3.5 w-3.5 text-blue-600" />
                          Trip Reservations ({userBookings.length})
                        </h4>
                        <div className="border border-slate-100 rounded-xl overflow-x-auto">
                          <table className="w-full text-xs min-w-[600px]">
                            <thead className="bg-slate-50 border-b border-slate-100">
                              <tr>
                                <th className="text-left py-2 px-3 text-slate-500 font-semibold uppercase whitespace-nowrap">Booking ID</th>
                                <th className="text-left py-2 px-3 text-slate-500 font-semibold uppercase whitespace-nowrap">Vehicle</th>
                                <th className="text-left py-2 px-3 text-slate-500 font-semibold uppercase whitespace-nowrap">Period</th>
                                <th className="text-left py-2 px-3 text-slate-500 font-semibold uppercase whitespace-nowrap">Amount</th>
                                <th className="text-left py-2 px-3 text-slate-500 font-semibold uppercase whitespace-nowrap">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                              {userBookings.length > 0 ? (
                                userBookings.map((bk, i) => (
                                  <tr key={i} className="hover:bg-slate-50/50">
                                    <td className="py-2 px-3 font-mono font-medium text-slate-900 whitespace-nowrap">
                                      {bk.id?.slice(0, 8).toUpperCase() || formatVisualId(bk.id, 'booking', i)}
                                    </td>
                                    <td className="py-2 px-3 font-medium text-slate-800 whitespace-nowrap">
                                      {bk.car_name || bk.car || (bk.vehicle ? `${bk.vehicle.brand} ${bk.vehicle.model}` : 'Vehicle')}
                                    </td>
                                    <td className="py-2 px-3 text-slate-600 whitespace-nowrap">
                                      {bk.start_date || bk.dates} to {bk.end_date}
                                    </td>
                                    <td className="py-2 px-3 font-semibold text-slate-900 whitespace-nowrap">
                                      {formatINR(bk.amount || bk.total_price || 0)}
                                    </td>
                                    <td className="py-2 px-3 whitespace-nowrap">
                                      <StatusBadge status={bk.status || bk.booking_status} size="sm" />
                                    </td>
                                  </tr>
                                ))
                              ) : (
                                <tr>
                                  <td colSpan={5} className="py-6 text-center text-slate-400">
                                    No trips found for this host.
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {activeModalTab === 'vehicles' && (
                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1.5 mb-1">
                          <Car className="h-3.5 w-3.5 text-blue-600" />
                          Hosted Cars ({hostedCars.length})
                        </h4>
                        <div className="border border-slate-100 rounded-xl overflow-x-auto">
                          <table className="w-full text-xs min-w-[600px]">
                            <thead className="bg-slate-50 border-b border-slate-100">
                              <tr>
                                <th className="text-left py-2 px-3 text-slate-500 font-semibold uppercase whitespace-nowrap">Car ID</th>
                                <th className="text-left py-2 px-3 text-slate-500 font-semibold uppercase whitespace-nowrap">Model</th>
                                <th className="text-left py-2 px-3 text-slate-500 font-semibold uppercase whitespace-nowrap">Reg Number</th>
                                <th className="text-left py-2 px-3 text-slate-500 font-semibold uppercase whitespace-nowrap">Daily Price</th>
                                <th className="text-left py-2 px-3 text-slate-500 font-semibold uppercase whitespace-nowrap">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                              {hostedCars.length > 0 ? (
                                hostedCars.map((car, i) => (
                                  <tr key={i} className="hover:bg-slate-50/50">
                                    <td className="py-2 px-3 font-mono font-medium text-slate-900 whitespace-nowrap">
                                      {car.id?.slice(0, 8).toUpperCase() || formatVisualId(car, 'car', i)}
                                    </td>
                                    <td className="py-2 px-3 font-medium text-slate-800 whitespace-nowrap">
                                      {car.brand} {car.model}
                                    </td>
                                    <td className="py-2 px-3 text-slate-600 whitespace-nowrap">
                                      {car.registration_number || car.rc_number || '—'}
                                    </td>
                                    <td className="py-2 px-3 font-semibold text-slate-900 whitespace-nowrap">
                                      {formatINR(car.pricePerDay || car.dailyPrice || 0)}/day
                                    </td>
                                    <td className="py-2 px-3 whitespace-nowrap">
                                      <StatusBadge status={car.status || 'under_review'} size="sm" />
                                    </td>
                                  </tr>
                                ))
                              ) : (
                                <tr>
                                  <td colSpan={5} className="py-6 text-center text-slate-400">
                                    No hosted vehicles found.
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {activeModalTab === 'rentals' && (
                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1.5 mb-1">
                          <TrendingUp className="h-3.5 w-3.5 text-blue-600" />
                          Rentals Received ({rcvdBookings.length})
                        </h4>
                        <div className="border border-slate-100 rounded-xl overflow-x-auto">
                          <table className="w-full text-xs min-w-[600px]">
                            <thead className="bg-slate-50 border-b border-slate-100">
                              <tr>
                                <th className="text-left py-2 px-3 text-slate-500 font-semibold uppercase whitespace-nowrap">Booking ID</th>
                                <th className="text-left py-2 px-3 text-slate-500 font-semibold uppercase whitespace-nowrap">Vehicle</th>
                                <th className="text-left py-2 px-3 text-slate-500 font-semibold uppercase whitespace-nowrap">Renter</th>
                                <th className="text-left py-2 px-3 text-slate-500 font-semibold uppercase whitespace-nowrap">Period</th>
                                <th className="text-left py-2 px-3 text-slate-500 font-semibold uppercase whitespace-nowrap">Earnings</th>
                                <th className="text-left py-2 px-3 text-slate-500 font-semibold uppercase whitespace-nowrap">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                              {rcvdBookings.length > 0 ? (
                                rcvdBookings.map((bk, i) => (
                                  <tr key={i} className="hover:bg-slate-50/50">
                                    <td className="py-2 px-3 font-mono font-medium text-slate-900 whitespace-nowrap">
                                      {bk.id?.slice(0, 8).toUpperCase() || formatVisualId(bk.id, 'booking', i)}
                                    </td>
                                    <td className="py-2 px-3 font-medium text-slate-800 whitespace-nowrap">
                                      {bk.car_name || bk.car || (bk.vehicle ? `${bk.vehicle.brand} ${bk.vehicle.model}` : 'Vehicle')}
                                    </td>
                                    <td className="py-2 px-3 text-slate-600 whitespace-nowrap">
                                      {bk.customer_name || bk.user || 'Customer'}
                                    </td>
                                    <td className="py-2 px-3 text-slate-500 font-mono whitespace-nowrap">
                                      {bk.start_date || bk.dates} to {bk.end_date}
                                    </td>
                                    <td className="py-2 px-3 font-semibold text-slate-900 whitespace-nowrap">
                                      {formatINR(bk.amount || bk.total_price || 0)}
                                    </td>
                                    <td className="py-2 px-3 whitespace-nowrap">
                                      <StatusBadge status={bk.status || bk.booking_status} size="sm" />
                                    </td>
                                  </tr>
                                ))
                              ) : (
                                <tr>
                                  <td colSpan={6} className="py-6 text-center text-slate-400">
                                    No hire orders received yet.
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </Modal>

      {/* Edit Host Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => { setShowEditModal(false); setSelectedHost(null); }}
        title="Edit Host Details"
        size="lg"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <Input
            label="Full Name"
            value={editFormData.name}
            onChange={(e) => setEditFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="e.g. Rajesh Kumar"
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Phone Number"
              value={editFormData.phone}
              onChange={(e) => setEditFormData(prev => ({ ...prev, phone: e.target.value }))}
              placeholder="+91 98765 43210"
              required
            />
            <Input
              label="City"
              value={editFormData.city}
              onChange={(e) => setEditFormData(prev => ({ ...prev, city: e.target.value }))}
              placeholder="e.g. Mumbai"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
              Account Status
            </label>
            <select
              value={editFormData.status}
              onChange={(e) => setEditFormData(prev => ({ ...prev, status: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
            >
              <option value="active">Active</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>

          {editFormData.status === 'blocked' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5 animate-slide-in">
                Block Reason / WhatsApp Message
              </label>
              <textarea
                value={editFormData.reason || ''}
                onChange={(e) => setEditFormData(prev => ({ ...prev, reason: e.target.value }))}
                placeholder="Describe reason for blocking this host (sent via WhatsApp)..."
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white animate-slide-in"
                rows={3}
                required
              />
            </div>
          )}

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
            <Button variant="secondary" type="button" onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirmation Suspension Dialog */}
      <ConfirmDialog
        isOpen={showConfirmDialog}
        onClose={() => { setShowConfirmDialog(false); setSelectedHost(null); }}
        onConfirm={handleAction}
        title={actionType === 'delete' ? 'Delete Host Account' : (actionType === 'block' ? 'Suspend Host Account' : 'Activate Host Account')}
        message={actionType === 'delete' ? `Are you sure you want to permanently delete ${selectedHost?.name || 'this host'}? This cannot be undone.` : (actionType === 'block' ? `Are you sure you want to suspend the account of ${selectedHost?.name || 'this host'}? They will not be able to list new cars.` : `Activate the host account for ${selectedHost?.name || 'this host'}?`)}
        variant={actionType === 'delete' || actionType === 'block' ? 'danger' : 'primary'}
        actionName={actionType === 'delete' ? 'Delete' : (actionType === 'block' ? 'Suspend' : 'Activate')}
        showReasonField={actionType === 'block'}
      />
    </div>
  );
};

export default Hosts;
