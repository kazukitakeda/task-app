type Props = {
    label: string;
    onClick: () => void;
};

export function Button({ label, onClick }: Props) {
    return (
        <button
        onClick={onClick}
        style={{
            background: "none",
            border: "none",
            color: "blue",
            textDecoration: "underline",
            cursor: "pointer",
        }} >
            {label}
        </button>
    );
}