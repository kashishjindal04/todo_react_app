import {
	Button,
	Container,
	Text,
	Title,
	Modal,
	TextInput,
	Group,
	Card,
	ActionIcon,
	Checkbox,
} from '@mantine/core';
import { useState, useRef, useEffect } from 'react';
import { MoonStars, Sun, Trash } from 'tabler-icons-react';
import {
	MantineProvider,
	ColorSchemeProvider,
	ColorScheme,
} from '@mantine/core';
import { useColorScheme } from '@mantine/hooks';
import { useHotkeys, useLocalStorage } from '@mantine/hooks';

export default function App() {
	const [tasks, setTasks] = useState([]);
	const [opened, setOpened] = useState(false);

	const preferredColorScheme = useColorScheme();
	const [colorScheme, setColorScheme] = useLocalStorage({
		key: 'mantine-color-scheme',
		defaultValue: 'light',
		getInitialValueInEffect: true,
	});
	const toggleColorScheme = value =>
		setColorScheme(value || (colorScheme === 'dark' ? 'light' : 'dark'));

	useHotkeys([['mod+J', () => toggleColorScheme()]]);

	const taskTitle = useRef('');
	const taskSummary = useRef('');

	function createTask() {
		const newTasks = [
			...tasks,
			{
				title: taskTitle.current.value,
				summary: taskSummary.current.value,
				isCompleted: false, // ✅ new property
			},
		];
		setTasks(newTasks);
		saveTasks(newTasks);
	}

	function deleteTask(index) {
		const cloned = [...tasks];
		cloned.splice(index, 1);
		setTasks(cloned);
		saveTasks(cloned);
	}

	function toggleComplete(index) {
		const updated = [...tasks];
		updated[index].isCompleted = !updated[index].isCompleted; // ✅ toggle
		setTasks(updated);
		saveTasks(updated);
	}

	function loadTasks() {
		const loaded = localStorage.getItem('tasks');
		const parsed = JSON.parse(loaded);
		if (parsed) setTasks(parsed);
	}

	function saveTasks(tasks) {
		localStorage.setItem('tasks', JSON.stringify(tasks));
	}

	useEffect(() => {
		loadTasks();
	}, []);

	return (
		<ColorSchemeProvider
			colorScheme={colorScheme}
			toggleColorScheme={toggleColorScheme}>
			<MantineProvider
				theme={{ colorScheme, defaultRadius: 'md' }}
				withGlobalStyles
				withNormalizeCSS>
				<div className='App'>
					<Modal
						opened={opened}
						size='md'
						title='New Task'
						withCloseButton={false}
						onClose={() => setOpened(false)}
						centered>
						<TextInput
							mt='md'
							ref={taskTitle}
							placeholder='Task Title'
							required
							label='Title'
						/>
						<TextInput
							ref={taskSummary}
							mt='md'
							placeholder='Task Summary'
							label='Summary'
						/>
						<Group mt='md' position='apart'>
							<Button onClick={() => setOpened(false)} variant='subtle'>
								Cancel
							</Button>
							<Button
								onClick={() => {
									createTask();
									setOpened(false);
								}}>
								Create Task
							</Button>
						</Group>
					</Modal>

					<Container size={550} my={40}>
						<Group position='apart'>
							<Title
								sx={theme => ({
									fontFamily: `Greycliff CF, ${theme.fontFamily}`,
									fontWeight: 900,
								})}>
								My Tasks
							</Title>
							<ActionIcon
								color='blue'
								onClick={() => toggleColorScheme()}
								size='lg'>
								{colorScheme === 'dark' ? (
									<Sun size={16} />
								) : (
									<MoonStars size={16} />
								)}
							</ActionIcon>
						</Group>

						{tasks.length > 0 ? (
							tasks.map((task, index) => {
								if (task.title) {
									return (
										<Card
											withBorder
											key={index}
											mt='sm'
											style={{
												opacity: task.isCompleted ? 0.6 : 1,
												textDecoration: task.isCompleted ? 'line-through' : 'none',
											}}>
											<Group position='apart'>
												<Checkbox
													checked={task.isCompleted}
													onChange={() => toggleComplete(index)}
													label={<Text weight='bold'>{task.title}</Text>}
												/>
												<ActionIcon
													onClick={() => deleteTask(index)}
													color='red'
													variant='transparent'>
													<Trash />
												</ActionIcon>
											</Group>
											<Text color='dimmed' size='md' mt='sm'>
												{task.summary
													? task.summary
													: 'No summary was provided for this task'}
											</Text>
										</Card>
									);
								}
							})
						) : (
							<Text size='lg' mt='md' color='dimmed'>
								You have no tasks
							</Text>
						)}

						<Button onClick={() => setOpened(true)} fullWidth mt='md'>
							New Task
						</Button>
					</Container>
				</div>
			</MantineProvider>
		</ColorSchemeProvider>
	);
}
