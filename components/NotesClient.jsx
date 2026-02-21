"use client"
import { createOpaqueFallbackRouteParams } from 'next/dist/server/request/fallback-params';
import React, { useState } from 'react'
import toast from 'react-hot-toast';

const NotesClient = ({ initialNotes }) => {
    
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [loading, setLoading] = useState(false);
    const [notes,setNotes] = useState(initialNotes)


    const [editId, setEditId] = useState(null);
    const [editTitle, setEditTitle] = useState("");
    const [editContent, setEditContent] = useState("");

    const createNote = async (e) => {
        e.preventDefault();
        if (!title.trim() || !content.trim()) {
            return
        }
        setLoading(true);
        try {
            const response = await fetch("/api/notes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body:JSON.stringify({title,content})
            })
            const result = await response.json();
            if (result.success) {
                setNotes((prev) => [...prev, result.data])
                setLoading(false);
                setContent('');
                setTitle('')
                toast.success('Notes Created Successfully')
            }
           
        } catch (error) {
            console.log('ERROR: ' + error);
            toast.success('Notes Created Successfully')
        }
    }

    const deleteNote = async (id) => {
        try {
            const response = await fetch(`/api/notes/${id}`, {
                method:"DELETE"
            });
            const result = await response.json();
            if (result.success) {
                setNotes(notes.filter(note => note.id !== id));
                toast.success("Notes Deleted Successfully")
            }

        } catch (error) {
            toast.error("Something went wrong")
        }
    }

    const updateNote = async (id) => {
       if (!editTitle.trim() || !editContent.trim()) {
    return;
}

        setLoading(true)
        try {
            const response = await fetch(`/api/notes/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: editTitle, content: editContent })
            })
            const result = await response.json();
            if (result.success) {
                setNotes(notes.map(note => (note.id === id ? result.data : note)));
                setEditId(null)
                setTitle('');
                setContent("");
                toast.success("Notes updates  succesfully")
            }
            setLoading(false);
        } catch (error) {
            console.log("ERROR : " + error.message
            )
            toast.error("Something went wrong");
        }
    }

    const startEdit = async (note) => {
        setEditId(note.id);
        setEditContent(note.content);
        setEditTitle(note.title);
    }

    const cancelEdit = async (note) => {
        setEditId(null);
        setEditContent("");
        setEditTitle("");
    }

    return (
        <div className='space-y-6'>
            <form onSubmit={createNote} className='bg-white p-6 rounded-lg shadow-md'>
                <h2 className='text-gray-800 text-xl font-semibold mb-4'>Create New Note</h2>
                <div className="space-y-4">
                    <label htmlFor='title' className='text-sm font-bold'>Title</label>
                    <input
                        id='title'
                        type="text"
                        className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-200"
                        value={title}
                        onChange={(e)=>setTitle(e.target.value)}
                        placeholder='Note Title'
                        required
                    />
                    <label htmlFor='content' className='text-sm font-bold'>Content</label>
                    <textarea
                        id='content'
                        className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-200"
                        placeholder="Note Content"
                        onChange={(e) => setContent(e.target.value)}
                        rows={4}
                        required
                        value={content}>
                    </textarea>
                    <button
                        type='Submit'
                        disabled={ loading }
                        className="bg-blue-500 text-white px-6 py-2 rounded-md hover:bg-blue-600 disabled:cursor-not-allowed cursor-pointer">
                        {loading ? "Creating..." : "Create Note"}</button>
                </div>
            </form>
            <div className="space-y-4">
                <h2 className="text-xl font-semibold">Your Notes ({notes.length})</h2>
                {notes.length === 0 ? (<p className='text-gray-500'>No Notes Yet. Create Your First Note Above</p>) : (
                    notes.map((note) => (<div key={note.id || note._id} className='bg-white p-6 rounded-lg shadow-md'>
                        {editId===note.id ? 
                            (<>
                                <div className="space-y-4">
                                    <label htmlFor='title' className='text-sm font-bold'>Title</label>
                                    <input
                                        id='title'
                                        type="text"
                                        className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-200"
                                        value={editTitle}
                                        onChange={(e)=>setEditTitle(e.target.value)}
                                        placeholder='New Title'
                                        required
                                    />
                                     <label htmlFor='content' className='text-sm font-bold'>Content</label>
                                    <textarea
                                    value={editContent}
                                    id='content'
                                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-200"
                                    placeholder="Note Content"
                                    onChange={(e) => setEditContent(e.target.value)}
                                    rows={4}
                                    required
                                    >
                                </textarea>
                                <div className="flex gap-2">
                                <button
                                    
                                    disabled={ loading }
                                        className="bg-green-500 text-white px-6 py-2 rounded-md hover:bg-green-600 disabled:cursor-not-allowed cursor-pointer"
                                    onClick={()=>updateNote(note.id || note._id)}>
                                    {loading ? "Saving..." : "Save Note"}</button>
                        
                                    <button
                                    type='button'
                                    disabled={ loading }
                                        className="bg-gray-500 text-white px-6 py-2 rounded-md hover:bg-gray-600 disabled:cursor-not-allowed cursor-pointer"
                                    onClick={cancelEdit}>
                                            Cancel</button>
                                        </div>
                                </div></>)
                        : 
                        ( <><div className="flex justify-between items-start mb-2">
                            <h3 className="text-lg font-semibold">{note.title}</h3>
                            <div className="flex gap-2">
                                <button className="text-blue-500 hover:text-blue-700 text-sm cursor-pointer"
                                onClick={()=>startEdit(note)}>Edit</button>
                                <button className="text-red-500 hover:text-red-700 text-sm cursor-pointer" onClick={()=>deleteNote(note.id)}>Delete</button>
                            </div>
                            </div>
                                <p className="text-gray-700 mb-2 ">{note.content}</p>
                        <p className="text-gray-500 mb-2 text-xs">Created: {new Date(note.createdAt).toLocaleDateString()}</p>
                        {note.updatedAt !== note.createdAt && (<p className="text-gray-500 mb-2 text-xs">UpdatedAt: {new Date(note.updatedAt).toLocaleDateString()}</p>)}
                            
                            </>)}
                       
                       
                    </div>))
                )}
            </div>
        </div>
    )
};

export default NotesClient