import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';

const BusTable = ({ buses, onEdit, onDelete, onView }) => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedBus, setSelectedBus] = useState(null);

  const handleDeleteClick = (bus) => {
    setSelectedBus(bus);
    setOpenDialog(true);
  };

  const handleConfirmDelete = () => {
    onDelete(selectedBus._id);
    setOpenDialog(false);
  };

  return (
    <>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><strong>Bus Number</strong></TableCell>
              <TableCell><strong>Bus Name</strong></TableCell>
              <TableCell><strong>Total Seats</strong></TableCell>
              <TableCell><strong>Assigned Driver</strong></TableCell>
              <TableCell><strong>Assigned Route</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell align="center"><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {buses.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  No buses found
                </TableCell>
              </TableRow>
            ) : (
              buses.map((bus) => (
                <TableRow key={bus._id} hover>
                  <TableCell>{bus.busNumber}</TableCell>
                  <TableCell>{bus.busName}</TableCell>
                  <TableCell>{bus.totalSeats}</TableCell>
                  <TableCell>
                    {bus.assignedDriver ? bus.assignedDriver.name : 'Not Assigned'}
                  </TableCell>
                  <TableCell>
                    {bus.assignedRoute ? bus.assignedRoute.routeName : 'Not Assigned'}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={bus.isActive ? 'Active' : 'Inactive'}
                      color={bus.isActive ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      color="info"
                      onClick={() => onView(bus)}
                      size="small"
                    >
                      <VisibilityIcon />
                    </IconButton>
                    <IconButton
                      color="primary"
                      onClick={() => onEdit(bus)}
                      size="small"
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      color="error"
                      onClick={() => handleDeleteClick(bus)}
                      size="small"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Delete Confirmation Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete bus {selectedBus?.busNumber}?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default BusTable;