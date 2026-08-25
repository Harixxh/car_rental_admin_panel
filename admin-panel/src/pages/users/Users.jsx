import { useState, useEffect, useMemo, useCallback, memo } from 'react';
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
import { formatINR, formatDate, formatVisualId } from '../../utils/formatters';
import {
  Users as UsersIcon, UserCheck, UserX, UserPlus,
  Eye, Ban, Check, X, Edit2, Trash2, Plus, Calendar,
  Mail, Car, TrendingUp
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

const Users = () => {
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeModalTab, setActiveModalTab] = useState('bookings'); // 'bookings' | 'vehicles' | 'rentals'

  // Dialog and Modal states
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [actionType, setActionType] = useState('');
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showFormModal, setShowFormModal] = useState(false);
  const [formMode, setFormMode] = useState('add'); // 'add' | 'edit'
  const [toastMessage, setToastMessage] = useState('');

  // Form State
  const [formData, setFormData] = useState({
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

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;

    const loadData = async () => {
      try {
        const [usersRes, bookingsRes, carsRes] = await Promise.all([
          userService.getAllUsers({ signal: controller.signal }),
          bookingService.getAllBookings({ signal: controller.signal }),
          carService.getAllCars({ signal: controller.signal })
        ]);
        if (isMounted) {
          setUsers(usersRes.data || usersRes || []);
          setBookings(bookingsRes.data || bookingsRes || []);
          setCars(carsRes.data || carsRes || []);
          setError('');
        }
      } catch (err) {
        if (isMounted) setError('Failed to load users or related portal data');
        console.error(err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadData();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, []);

  const handleOpenAddModal = useCallback(() => {
    setFormMode('add');
    setFormData({
      name: '',
      phone: '',
      city: '',
      status: 'active'
    });
    setShowFormModal(true);
  }, []);

  const handleOpenEditModal = useCallback((user) => {
    setFormMode('edit');
    setSelectedUser(user);
    setFormData({
      name: user.name || '',
      phone: user.phone || '',
      city: user.city || '',
      status: user.status || 'active',
      reason: ''
    });
    setShowFormModal(true);
  }, []);

  const handleFormSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) return;

    if (formMode === 'add') {
      const res = await userService.createUser(formData);
      if (res.data) {
        const newUser = {
          ...res.data,
          accountType: 'customer',
          status: res.data.status || 'active',
          bookingCount: res.data.bookingCount || 0,
          totalSpent: res.data.totalSpent || 0,
          created_at: res.data.created_at || res.data.registrationDate,
        };
        setUsers(prev => [newUser, ...prev]);
        showToast('User created successfully');
      }
    } else if (formMode === 'edit' && selectedUser) {
      const dataToSubmit = { ...formData };
      if (dataToSubmit.status !== 'blocked') {
        delete dataToSubmit.reason;
      }
      await userService.updateUser(selectedUser.id, dataToSubmit);
      setUsers(prev => prev.map(u => u.id === selectedUser.id ? { ...u, ...dataToSubmit } : u));
      showToast('User updated successfully');
    }
    setShowFormModal(false);
    setSelectedUser(null);
  }, [formData, formMode, selectedUser]);

  const handleDeleteUser = useCallback((user) => {
    setSelectedUser(user);
    setActionType('delete');
    setShowConfirmDialog(true);
  }, []);

  const handleBlockUser = useCallback((user) => {
    setSelectedUser(user);
    setActionType('block');
    setShowConfirmDialog(true);
  }, []);

  const handleUnblockUser = useCallback((user) => {
    setSelectedUser(user);
    setActionType('unblock');
    setShowConfirmDialog(true);
  }, []);

  const handleViewUser = useCallback((user) => {
    setSelectedUser(user);
    setActiveModalTab('bookings');
    setShowDetailModal(true);
  }, []);

  const handleConfirmAction = useCallback(async (reason) => {
    if (!selectedUser) return;
    const targetId = selectedUser.id;
    const targetAction = actionType;

    setShowConfirmDialog(false);

    if (targetAction === 'delete') {
      setUsers(prev => prev.filter(u => u.id !== targetId));
      await userService.deleteUser(targetId);
      if (selectedUser.accountType === 'host') {
        showToast('Host removed from the list');
      } else {
        showToast('User deleted successfully');
      }
    } else if (targetAction === 'block') {
      setUsers(prev => prev.map(u => u.id === targetId ? { ...u, status: 'blocked' } : u));
      await userService.blockUser(targetId, reason);
      if (selectedUser.accountType === 'host') {
        showToast('Host account marked as blocked');
      } else {
        showToast('User account blocked');
      }
    } else if (targetAction === 'unblock') {
      setUsers(prev => prev.map(u => u.id === targetId ? { ...u, status: 'active' } : u));
      await userService.unblockUser(targetId);
      if (selectedUser.accountType === 'host') {
        showToast('Host account restored');
      } else {
        showToast('User account activated');
      }
    }
    setSelectedUser(null);
  }, [selectedUser, actionType]);

  const clearAllFilters = useCallback(() => {
    setSearchTerm('');
    setStatusFilter('');
    setDateFilter('');
  }, []);

  const filteredUsers = useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    return users.filter(user => {
      const matchesStatus = !statusFilter || user.status === statusFilter;
      if (!matchesStatus) return false;
      if (q) {
        const name = (user.name || '').toLowerCase();
        const email = (user.email || '').toLowerCase();
        const phone = (user.phone || '');
        const city = (user.city || '').toLowerCase();
        if (!name.includes(q) && !email.includes(q) && !phone.includes(q) && !city.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [users, statusFilter, debouncedSearch]);

  const stats = useMemo(() => {
    let total = users.length;
    let active = 0;
    let blocked = 0;
    let pending = 0;

    for (let i = 0; i < total; i++) {
      const st = users[i].status;
      if (st === 'active') active++;
      else if (st === 'blocked') blocked++;
      else if (st === 'pending') pending++;
    }

    return { total, active, blocked, pending };
  }, [users]);

  const columns = useMemo(() => [
    {
      header: 'Account',
      render: (user) => (
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-sm shrink-0 ring-1 ring-blue-200">
            {user.name?.charAt(0) || 'U'}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">{user.name}</p>
            <p className="text-xs text-slate-500 font-mono">ID: {formatVisualId(user, user.accountType === 'host' ? 'car-owner' : 'renter')} {user.city ? `· ${user.city}` : ''}</p>
          </div>
        </div>
      )
    },
    {
      header: 'Type',
      render: (user) => (
        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${user.accountType === 'host' ? 'bg-violet-50 text-violet-700 ring-1 ring-violet-200' : 'bg-sky-50 text-sky-700 ring-1 ring-sky-200'}`}>
          {user.accountType === 'host' ? 'Car Owner' : 'Renter'}
        </span>
      )
    },
    { header: 'Email', accessor: 'email' },
    { header: 'Phone', accessor: 'phone' },
    { header: 'Registered On', render: (u) => formatDate(u.created_at || u.registrationDate) },
    {
      header: 'Bookings',
      render: (user) => (
        <span className="font-semibold text-slate-900">
          {user.bookingCount || user.bookingsCount || 0}
        </span>
      )
    },
    {
      header: 'Amount',
      render: (user) => (
        <span className="font-semibold text-slate-900">
          {formatINR(user.totalSpent || (user.bookingCount ? user.bookingCount * 4200 : 0))}
        </span>
      )
    },
    {
      header: 'Status',
      render: (user) => <StatusBadge status={user.status} />
    },
    {
      header: 'Actions',
      render: (user) => (
        <div className="flex items-center space-x-1.5">
          <Button variant="ghost" size="sm" onClick={() => handleViewUser(user)} title="View User">
            <Eye className="h-4 w-4 text-slate-600" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleOpenEditModal(user)} title="Edit User">
            <Edit2 className="h-4 w-4 text-slate-600" />
          </Button>
          {user.status === 'active' ? (
            <Button variant="ghost" size="sm" onClick={() => handleBlockUser(user)} title="Block User">
              <Ban className="h-4 w-4 text-rose-500" />
            </Button>
          ) : (
            <Button variant="ghost" size="sm" onClick={() => handleUnblockUser(user)} title="Unblock User">
              <Check className="h-4 w-4 text-emerald-600" />
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={() => handleDeleteUser(user)} title="Delete User">
            <Trash2 className="h-4 w-4 text-rose-600" />
          </Button>
        </div>
      )
    }
  ], [handleViewUser, handleOpenEditModal, handleBlockUser, handleUnblockUser, handleDeleteUser]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <div className="h-8 bg-slate-100 rounded-lg w-40"></div>
          <div className="h-4 bg-slate-100 rounded w-64 mt-2"></div>
        </div>
        <LoadingSkeleton type="statgrid" />
        <LoadingSkeleton type="table" />
      </div>
    );
  }

  if (error && users.length === 0) {
    return (
      <ErrorState
        title="Failed to load users"
        message={error}
        onRetry={() => window.location.reload()}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg border border-slate-700 animate-fadeIn flex items-center gap-2">
          <Check className="h-4 w-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold font-display text-slate-900">Users</h1>
          <p className="text-sm text-slate-500 mt-1">Manage renters and car owners in one place.</p>
        </div>
        <Button variant="primary" onClick={handleOpenAddModal}>
          <Plus className="h-4 w-4 mr-1.5" />
          Add User
        </Button>
      </div>

      {/* Stat Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Users"
          value={stats.total}
          icon={UsersIcon}
          accentColor="teal"
        />
        <StatCard
          title="Active Accounts"
          value={stats.active}
          icon={UserCheck}
          accentColor="emerald"
        />
        <StatCard
          title="Blocked / Suspended"
          value={stats.blocked}
          icon={UserX}
          accentColor="rose"
        />
        <StatCard
          title="New / Pending"
          value={stats.pending}
          icon={UserPlus}
          accentColor="blue"
        />
      </div>

      {/* Filter Toolbar Card */}
      <div className="bg-white rounded-2xl ring-1 ring-slate-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6">
            <SearchInput
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by customer name, email, phone, city..."
              onClear={() => setSearchTerm('')}
            />
          </div>
          <div className="md:col-span-3">
            <FilterDropdown
              label="Status"
              options={statusOptions}
              value={statusFilter}
              onChange={setStatusFilter}
            />
          </div>
          <div className="md:col-span-3">
            <FilterDropdown
              label="Registration Window"
              options={dateOptions}
              value={dateFilter}
              onChange={setDateFilter}
            />
          </div>
        </div>
        {(statusFilter || searchTerm || dateFilter) && (
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">Showing {filteredUsers.length} of {users.length} users</span>
            <Button variant="ghost" size="sm" onClick={clearAllFilters}>
              <X className="h-4 w-4 mr-1" />
              Clear filters
            </Button>
          </div>
        )}
      </div>

      {/* Data Table or Empty State */}
      {filteredUsers.length === 0 ? (
        <EmptyState
          icon={<UsersIcon className="h-16 w-16 text-slate-400" />}
          title="No users found"
          description="Try adjusting your search criteria or add a new user record."
          action={
            <Button variant="primary" onClick={clearAllFilters}>
              Clear Filters
            </Button>
          }
        />
      ) : (
        <DataTable
          data={filteredUsers}
          columns={columns}
          searchable={false}
          pagination={true}
          pageSize={10}
        />
      )}

      {/* Add/Edit User Modal */}
      <Modal
        isOpen={showFormModal}
        onClose={() => { setShowFormModal(false); setSelectedUser(null); }}
        title={formMode === 'add' ? 'Add New User' : 'Edit User Profile'}
        size="lg"
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="space-y-4">
            <Input
              label="Full Name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="e.g. Aarav Sharma"
              required
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Phone Number"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="+91 98765 43210"
                required
              />
              <Input
                label="City"
                value={formData.city}
                onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                placeholder="e.g. Mumbai"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
              Account Status
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
            >
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>

          {formData.status === 'blocked' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5 animate-slide-in">
                Block Reason / WhatsApp Message
              </label>
              <textarea
                value={formData.reason || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
                placeholder="Describe reason for blocking this user (sent via WhatsApp)..."
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white animate-slide-in"
                rows={3}
                required
              />
            </div>
          )}

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
            <Button variant="secondary" type="button" onClick={() => setShowFormModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {formMode === 'add' ? 'Create User' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Dialog for Block, Unblock, Delete */}
      <ConfirmDialog
        isOpen={showConfirmDialog}
        onClose={() => setShowConfirmDialog(false)}
        onConfirm={handleConfirmAction}
        title={`${actionType.charAt(0).toUpperCase() + actionType.slice(1)} User`}
        message={`Are you sure you want to ${actionType} account for ${selectedUser?.name}?`}
        actionName={actionType.charAt(0).toUpperCase() + actionType.slice(1)}
        showReasonField={actionType === 'block'}
        variant={actionType === 'block' || actionType === 'delete' ? 'danger' : 'primary'}
      />

      {/* User Details & Booking History Modal */}
      <Modal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title="User Profile & Activity"
        size="3xl"
      >
        {selectedUser && (
          <div className="space-y-5">
            <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center font-bold text-2xl text-blue-700 shrink-0">
                {selectedUser.name?.charAt(0) || 'U'}
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-semibold font-display text-slate-900">{selectedUser.name}</h3>
                <p className="text-xs text-slate-500 flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  {selectedUser.email}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <StatusBadge status={selectedUser.status} size="sm" />
                  <span className="text-xs font-mono text-slate-400">ID: {formatVisualId(selectedUser, selectedUser.accountType === 'host' ? 'car-owner' : 'renter')}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-[11px] text-slate-500 uppercase font-semibold">Account Type</p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">{selectedUser.accountType === 'host' ? 'Car Owner' : 'Renter'}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-[11px] text-slate-500 uppercase font-semibold">Phone</p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">{selectedUser.phone || 'N/A'}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-[11px] text-slate-500 uppercase font-semibold">Location</p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">{selectedUser.city || 'India'}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-[11px] text-slate-500 uppercase font-semibold">Total Trips</p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">{selectedUser.bookingCount || 0}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-[11px] text-slate-500 uppercase font-semibold">{selectedUser.accountType === 'host' ? 'Lifetime Earnings' : 'Lifetime Spend'}</p>
                <p className="text-sm font-bold text-emerald-700 mt-0.5">
                  {formatINR(selectedUser.totalSpent || 0)}
                </p>
              </div>
            </div>

            {/* Activity and Details Area */}
            {(() => {
              const userBookings = bookings.filter(b => b.renter_id === selectedUser.id);
              const hostedCars = cars.filter(c => c.owner_id === selectedUser.id);
              const rcvdBookings = bookings.filter(b => b.vehicle_id ? cars.some(car => car.id === b.vehicle_id && car.owner_id === selectedUser.id) : b.vehicle?.owner_id === selectedUser.id);

              return (
                <div className="space-y-4">
                  {/* Tab Navigation for Hosts */}
                  {selectedUser.accountType === 'host' && (
                    <div className="flex border-b border-slate-100 text-sm font-medium gap-6">
                      <button
                        onClick={() => setActiveModalTab('bookings')}
                        className={`pb-2.5 border-b-2 transition-all ${activeModalTab === 'bookings'
                          ? 'border-blue-600 text-blue-600 font-semibold'
                          : 'border-transparent text-slate-500 hover:text-slate-900'
                          }`}
                      >
                        Trips Taken ({userBookings.length})
                      </button>
                      <button
                        onClick={() => setActiveModalTab('vehicles')}
                        className={`pb-2.5 border-b-2 transition-all ${activeModalTab === 'vehicles'
                          ? 'border-blue-600 text-blue-600 font-semibold'
                          : 'border-transparent text-slate-500 hover:text-slate-900'
                          }`}
                      >
                        Hosted Vehicles ({hostedCars.length})
                      </button>
                      <button
                        onClick={() => setActiveModalTab('rentals')}
                        className={`pb-2.5 border-b-2 transition-all ${activeModalTab === 'rentals'
                          ? 'border-blue-600 text-blue-600 font-semibold'
                          : 'border-transparent text-slate-500 hover:text-slate-900'
                          }`}
                      >
                        Rentals Received ({rcvdBookings.length})
                      </button>
                    </div>
                  )}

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
                                    No trips found for this user.
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {activeModalTab === 'vehicles' && selectedUser.accountType === 'host' && (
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
                                    No hosted vehicles found for this host.
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {activeModalTab === 'rentals' && selectedUser.accountType === 'host' && (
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

            <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100">
              <Button variant="secondary" onClick={() => { setShowDetailModal(false); handleOpenEditModal(selectedUser); }}>
                <Edit2 className="h-4 w-4 mr-1.5" />
                Edit Profile
              </Button>
              {selectedUser.status === 'active' ? (
                <Button variant="danger" onClick={() => { setShowDetailModal(false); handleBlockUser(selectedUser); }}>
                  Block Account
                </Button>
              ) : (
                <Button variant="primary" onClick={() => { setShowDetailModal(false); handleUnblockUser(selectedUser); }}>
                  Activate Account
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default memo(Users);
