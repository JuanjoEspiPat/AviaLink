import { borderRadius, height } from "@mui/system";

export const InputsSelectsStyles = {
    boxSizing: {
        width: "100%",
        marginTop: "5px",
        borderRadius: "5px",
        '& input': {
            backgroundColor: '#EDF2F4',
            height: "15px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
        },
        '& label': {
            fontSize: "15px"
        },
        '& .MuiInputBase-root ': {
            display: "flex",
            alignItems: "center",
            height: "42px",
        },
    },
    textFlied: {
        backgroundColor: '#EDF2F4',
    },

    input: {
        backgroundColor: '#EDF2F4',
        height: "38px",
    },
    '@media screen and (max-width: 768px)': {
        boxSizing: {
            marginLeft: "10px",
        }
    }
};