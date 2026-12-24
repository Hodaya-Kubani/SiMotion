// טבלה שמציגה את רשימת התרחישים, עם כפתור לפתיחת כל תרחיש
import {
  Button,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';

import { Link } from 'react-router-dom';
import { ScenarioRole, type ScenarioResponse } from '@simotion/shared';

interface ScenarioTableProps {
  scenarios: ScenarioResponse[];
  showRole?: boolean;
}

// הצבע של כל תפקיד בטבלה
const roleColors = {
  [ScenarioRole.OWNER]: 'primary',
  [ScenarioRole.EDITOR]: 'secondary',
  [ScenarioRole.VIEWER]: 'default',
} as const;

export default function ScenarioTable({
  scenarios,
  showRole = true,
}: ScenarioTableProps) {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table aria-label="Scenarios">
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>Description</TableCell>
            <TableCell>Duration (min)</TableCell>
            {showRole && <TableCell>My role</TableCell>}
            <TableCell>Last updated</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {scenarios.map((scenario) => (
            <TableRow key={scenario.id} hover>
              <TableCell sx={{ fontWeight: 600 }}>
                {scenario.name}
              </TableCell>

              <TableCell
                sx={{
                  maxWidth: 300,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
                title={scenario.description}
              >
                {scenario.description || '—'}
              </TableCell>

              <TableCell>
                {Number((scenario.durationMs / 60_000).toFixed(2))}
              </TableCell>

              {showRole && (
                <TableCell>
                  {scenario.myRole ? (
                    <Chip
                      label={scenario.myRole}
                      color={roleColors[scenario.myRole]}
                      size="small"
                      variant="outlined"
                    />
                  ) : (
                    '—'
                  )}
                </TableCell>
              )}

              <TableCell>
                {new Date(scenario.updatedAt).toLocaleString('en-GB')}
              </TableCell>

              <TableCell align="right">
                <Button
                  component={Link}
                  to={`/scenarios/${scenario.id}`}
                  variant="outlined"
                  size="small"
                >
                  Open
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}