import {
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TextField,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

export const unitKeys = [
  'id',
  'projectId',
  'buildingId',
  'name',
  'line',
  'type',
  'floor',
  'floorPlanPath',
  'coverImagePath',
  'modelPath',
  'currentState',
  'currentSubState',
  'meshId',
  'numBedrooms',
  'numBathrooms',
  'sqft',
  'affordable',
  'marketRent',

  'contractSignedDate',
  'leaseStartDate',
  'scheduledMoveInDate',
  'actualMoveInDate',

  'actualRent',
  'residentDeposit',
  'recurringCharges',

  'leaseEndDate',
  'scheduledMoveOutDate',
  'actualMoveOutDate',

  'turnoverGCId',
  'turnoverSignOffDate',
  'scheduledTurnoverStartDate',
  'actualTurnoverStartDate',
  'scheduledTurnoverCompletionDate',
  'actualTurnoverCompletionDate',
  'turnoverCost',
  'turnoverPaymentDate',

  'leasePublishDate',
  'leaseOfficeId',
];

export type CsvHeadersProps = {
  headersMap: Record<string, string>;
  onChange: (headersMap: Record<string, string>) => void;
};

export function CsvHeaders({ headersMap, onChange }: CsvHeadersProps) {
  return (
    <Accordion>
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        aria-controls="panel1-content"
        id="panel1-header"
      >
        Check CSV Headers and DB properties
      </AccordionSummary>
      <AccordionDetails>
        <Table sx={{ minWidth: 600 }}>
          <TableHead>
            <TableRow>
              <TableCell>DB Properties</TableCell>
              <TableCell>Csv Headers</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {unitKeys.map((unitKey) => (
              <TableRow key={unitKey}>
                <TableCell align="right" className="pr-24">
                  {unitKey}
                </TableCell>
                <TableCell>
                  <TextField
                    key={unitKey}
                    value={headersMap[unitKey] || ''}
                    onChange={(e) =>
                      onChange({ ...headersMap, [unitKey]: e.target.value })
                    }
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </AccordionDetails>
    </Accordion>
  );
}
